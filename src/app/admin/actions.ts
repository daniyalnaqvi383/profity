"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { query, queryOne, run } from "@/lib/db";
import {
  checkCredentials, clearLogin, createSession, destroySession, loginThrottle, recordFailedLogin, requireAdmin,
} from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { sanitizeContent } from "@/lib/content";
import { DEFAULT_SETTINGS } from "@/lib/schema";
import { adminLinkTargets, adminMedia, rescoreAll, scorePost } from "@/lib/admin-data";
import { SCHEMA_TYPES } from "@/lib/seo";
import { getSettings } from "@/lib/data";
import { pingIndexNow } from "@/lib/indexnow";

export interface ActionResult {
  ok: boolean;
  message: string;
  id?: number;
  slug?: string;
}

function refreshSite() {
  revalidatePath("/", "layout");
}

const str = (v: FormDataEntryValue | null) => String(v ?? "").trim();
const bool = (v: FormDataEntryValue | null) => (v === "on" || v === "1" || v === "true" ? 1 : 0);
const RESERVED = new Set(["admin", "api", "blog", "category", "tag", "author", "search", "media", "og", "feed.xml", "sitemap.xml", "robots.txt", "llms.txt", "page"]);

async function uniqueSlug(table: "posts" | "pages" | "categories" | "tags" | "authors", base: string, excludeId?: number) {
  let slug = slugify(base) || "untitled";
  if (table === "pages" && RESERVED.has(slug)) slug = `${slug}-page`;
  if (table === "posts" && slug === "page") slug = "page-post";
  let n = 1;
  const original = slug;
  while (await queryOne(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`, [slug, excludeId ?? -1])) {
    n++;
    slug = `${original}-${n}`;
  }
  return slug;
}

async function addRedirect(source: string, destination: string) {
  if (source === destination) return;
  // Point any existing redirects at the new URL to avoid chains, then add the new one.
  await run(`UPDATE redirects SET destination = ? WHERE destination = ?`, [destination, source]);
  await run(`DELETE FROM redirects WHERE source = ?`, [destination]);
  await run(
    `INSERT INTO redirects (source, destination, status_code) VALUES (?, ?, 301)
     ON CONFLICT(source) DO UPDATE SET destination = excluded.destination, status_code = 301`,
    [source, destination],
  );
}

// ---------------------------------------------------------------- auth
export async function loginAction(_prev: { error: string }, formData: FormData) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!loginThrottle(ip)) return { error: "Too many attempts. Wait 15 minutes and try again." };
  const email = str(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  if (!checkCredentials(email, password)) {
    recordFailedLogin(ip);
    return { error: "That email and password don't match. Check them and try again." };
  }
  clearLogin(ip);
  await createSession(email);
  const next = str(formData.get("next"));
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

// ---------------------------------------------------------------- posts
export interface PostInput {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string;
  featured_image_alt: string;
  category_id: number | null;
  author_id: number | null;
  status: "draft" | "published";
  is_featured: boolean;
  published_at: string | null;
  meta_title: string;
  meta_description: string;
  focus_keyword: string;
  canonical_url: string;
  noindex: boolean;
  og_title: string;
  og_description: string;
  og_image: string;
  tags: string[];
  faqs: { q: string; a: string }[];
  key_takeaways: string;
  schema_type: string;
  secondary_keywords: string;
  nofollow: boolean;
  /** Small fix (typo, formatting): keep the public "Updated" date unchanged. */
  minor_edit?: boolean;
}

export async function savePost(input: PostInput): Promise<ActionResult> {
  await requireAdmin();
  const title = input.title.trim();
  if (!title) return { ok: false, message: "Add a title before saving." };
  if (input.canonical_url && !/^https?:\/\//i.test(input.canonical_url.trim())) {
    return { ok: false, message: "Canonical URL must be a full address starting with https://" };
  }

  const existing = input.id ? await queryOne<{ slug: string; status: string; published_at: string | null; updated_at: string }>(`SELECT slug, status, published_at, updated_at FROM posts WHERE id = ?`, [input.id]) : undefined;
  if (input.id && !existing) return { ok: false, message: "This post no longer exists." };

  const slug = await uniqueSlug("posts", input.slug || title, input.id);
  const content = sanitizeContent(input.content);
  const now = new Date().toISOString();
  let publishedAt = input.published_at ? new Date(input.published_at).toISOString() : null;
  if (input.status === "published" && !publishedAt) publishedAt = existing?.published_at ?? now;
  // "Updated" date shown to readers and Google: only move it for real content changes.
  const updatedAt = input.minor_edit && existing ? String(existing.updated_at) : now;

  const faqs = JSON.stringify(
    (input.faqs ?? []).map((f) => ({ q: f.q.trim().slice(0, 300), a: f.a.trim().slice(0, 3000) })).filter((f) => f.q && f.a).slice(0, 20),
  );
  const takeaways = (input.key_takeaways ?? "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 8).join("\n");
  const secondary = (input.secondary_keywords ?? "").split(",").map((k) => k.trim()).filter(Boolean).slice(0, 8).join(", ");
  const schemaType = (SCHEMA_TYPES as readonly string[]).includes(input.schema_type) ? input.schema_type : "BlogPosting";

  const scored = await scorePost(
    {
      title, meta_title: input.meta_title, meta_description: input.meta_description, slug, focus_keyword: input.focus_keyword, content,
      excerpt: input.excerpt, featured_image: input.featured_image, featured_image_alt: input.featured_image_alt,
      faqs, key_takeaways: takeaways, secondary_keywords: secondary,
    },
    input.id,
  );
  const seo = { score: scored.score };
  const words = scored.words;
  const readingTime = scored.readingTime;

  const values = [
    title, slug, input.excerpt.trim(), content, input.featured_image.trim(), input.featured_image_alt.trim(),
    input.category_id || null, input.author_id || null, input.status, input.is_featured ? 1 : 0, publishedAt, updatedAt,
    input.meta_title.trim(), input.meta_description.trim(), input.focus_keyword.trim(), input.canonical_url.trim(),
    input.noindex ? 1 : 0, input.og_title.trim(), input.og_description.trim(), input.og_image.trim(), words, readingTime, seo.score,
    faqs, takeaways, schemaType, secondary, input.nofollow ? 1 : 0,
  ];

  let id = input.id;
  if (id) {
    await run(
      `UPDATE posts SET title=?, slug=?, excerpt=?, content=?, featured_image=?, featured_image_alt=?, category_id=?, author_id=?,
         status=?, is_featured=?, published_at=?, updated_at=?, meta_title=?, meta_description=?, focus_keyword=?, canonical_url=?,
         noindex=?, og_title=?, og_description=?, og_image=?, word_count=?, reading_time=?, seo_score=?,
         faqs=?, key_takeaways=?, schema_type=?, secondary_keywords=?, nofollow=? WHERE id=?`,
      [...values, id],
    );
    // Changing the URL of a live post: keep old links and rankings with a 301.
    if (existing && existing.slug !== slug && existing.status === "published") {
      await addRedirect(`/blog/${existing.slug}`, `/blog/${slug}`);
    }
  } else {
    const res = await run(
      `INSERT INTO posts (title, slug, excerpt, content, featured_image, featured_image_alt, category_id, author_id, status, is_featured,
         published_at, updated_at, meta_title, meta_description, focus_keyword, canonical_url, noindex, og_title, og_description, og_image,
         word_count, reading_time, seo_score, faqs, key_takeaways, schema_type, secondary_keywords, nofollow) VALUES (${values.map(() => "?").join(",")})`,
      values,
    );
    id = res.lastId;
  }

  if (input.is_featured) await run(`UPDATE posts SET is_featured = 0 WHERE id != ?`, [id]);

  // Tags
  await run(`DELETE FROM post_tags WHERE post_id = ?`, [id]);
  const tagNames = Array.from(new Set(input.tags.map((t) => t.trim()).filter(Boolean))).slice(0, 15);
  for (const name of tagNames) {
    let tag = await queryOne<{ id: number }>(`SELECT id FROM tags WHERE LOWER(name) = LOWER(?)`, [name]);
    if (!tag) {
      const tslug = await uniqueSlug("tags", name);
      const r = await run(`INSERT INTO tags (name, slug) VALUES (?, ?)`, [name, tslug]);
      tag = { id: r.lastId };
    }
    await run(`INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)`, [id, Number(tag.id)]);
  }

  refreshSite();
  const live = input.status === "published" && !!publishedAt && publishedAt <= now;
  let label = input.status === "published" ? (live ? (existing?.status === "published" ? "Updated" : "Published") : "Scheduled") : "Draft saved";
  if (live && !input.noindex) {
    const site = await getSettings();
    const cat = input.category_id ? await queryOne<{ slug: string }>(`SELECT slug FROM categories WHERE id = ?`, [input.category_id]) : undefined;
    const pinged = await pingIndexNow(site.siteUrl, [`/blog/${slug}`, "/", "/blog", ...(cat ? [`/category/${cat.slug}`] : [])]);
    if (pinged === "sent") label += ". Bing and Yandex notified";
  }
  return { ok: true, message: label, id, slug };
}

export async function deletePost(id: number) {
  await requireAdmin();
  const p = await queryOne<{ slug: string; status: string }>(`SELECT slug, status FROM posts WHERE id = ?`, [id]);
  await run(`DELETE FROM post_tags WHERE post_id = ?`, [id]);
  await run(`DELETE FROM posts WHERE id = ?`, [id]);
  refreshSite();
  return { ok: true, message: p ? `Deleted. Add a redirect for /blog/${p.slug} if other sites link to it.` : "Deleted" };
}

export async function deletePostAndGo(formData: FormData) {
  await deletePost(Number(formData.get("id")));
  redirect("/admin/posts");
}

// ---------------------------------------------------------------- pages
export interface PageInput {
  id?: number;
  title: string;
  slug: string;
  content: string;
  meta_title: string;
  meta_description: string;
  noindex: boolean;
  show_in_footer: boolean;
  status: "draft" | "published";
}

export async function savePage(input: PageInput): Promise<ActionResult> {
  await requireAdmin();
  if (!input.title.trim()) return { ok: false, message: "Add a title before saving." };
  const existing = input.id ? await queryOne<{ slug: string }>(`SELECT slug FROM pages WHERE id = ?`, [input.id]) : undefined;
  const slug = await uniqueSlug("pages", input.slug || input.title, input.id);
  const vals = [input.title.trim(), slug, sanitizeContent(input.content), input.meta_title.trim(), input.meta_description.trim(),
    input.noindex ? 1 : 0, input.show_in_footer ? 1 : 0, input.status, new Date().toISOString()];
  let id = input.id;
  if (id) {
    await run(`UPDATE pages SET title=?, slug=?, content=?, meta_title=?, meta_description=?, noindex=?, show_in_footer=?, status=?, updated_at=? WHERE id=?`, [...vals, id]);
    if (existing && existing.slug !== slug) await addRedirect(`/${existing.slug}`, `/${slug}`);
  } else {
    id = (await run(`INSERT INTO pages (title, slug, content, meta_title, meta_description, noindex, show_in_footer, status, updated_at) VALUES (?,?,?,?,?,?,?,?,?)`, vals)).lastId;
  }
  refreshSite();
  return { ok: true, message: input.status === "published" ? "Page published" : "Draft saved", id, slug };
}

export async function deletePageAndGo(formData: FormData) {
  await requireAdmin();
  await run(`DELETE FROM pages WHERE id = ?`, [Number(formData.get("id"))]);
  refreshSite();
  redirect("/admin/pages");
}

// ---------------------------------------------------------------- categories / tags / authors
export async function saveCategory(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = Number(fd.get("id")) || undefined;
  const name = str(fd.get("name"));
  if (!name) return { ok: false, message: "Enter a category name." };
  const old = id ? await queryOne<{ slug: string }>(`SELECT slug FROM categories WHERE id = ?`, [id]) : undefined;
  const slug = await uniqueSlug("categories", str(fd.get("slug")) || name, id);
  const color = /^#[0-9a-f]{6}$/i.test(str(fd.get("color"))) ? str(fd.get("color")) : "#0e5e6f";
  const vals = [name, slug, str(fd.get("description")), color, str(fd.get("meta_title")), str(fd.get("meta_description")),
    Number(fd.get("sort_order")) || 0, bool(fd.get("show_in_nav"))];
  if (id) {
    await run(`UPDATE categories SET name=?, slug=?, description=?, color=?, meta_title=?, meta_description=?, sort_order=?, show_in_nav=? WHERE id=?`, [...vals, id]);
    if (old && old.slug !== slug) await addRedirect(`/category/${old.slug}`, `/category/${slug}`);
  } else {
    await run(`INSERT INTO categories (name, slug, description, color, meta_title, meta_description, sort_order, show_in_nav) VALUES (?,?,?,?,?,?,?,?)`, vals);
  }
  refreshSite();
  return { ok: true, message: id ? "Category updated" : "Category added" };
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  await run(`UPDATE posts SET category_id = NULL WHERE category_id = ?`, [Number(fd.get("id"))]);
  await run(`DELETE FROM categories WHERE id = ?`, [Number(fd.get("id"))]);
  refreshSite();
  redirect("/admin/categories");
}

export async function saveTag(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = Number(fd.get("id")) || undefined;
  const name = str(fd.get("name"));
  if (!name) return { ok: false, message: "Enter a tag name." };
  const old = id ? await queryOne<{ slug: string }>(`SELECT slug FROM tags WHERE id = ?`, [id]) : undefined;
  const slug = await uniqueSlug("tags", str(fd.get("slug")) || name, id);
  if (id) {
    await run(`UPDATE tags SET name=?, slug=?, description=?, meta_title=?, meta_description=? WHERE id=?`, [name, slug, str(fd.get("description")), str(fd.get("meta_title")), str(fd.get("meta_description")), id]);
    if (old && old.slug !== slug) await addRedirect(`/tag/${old.slug}`, `/tag/${slug}`);
  } else {
    await run(`INSERT INTO tags (name, slug, description, meta_title, meta_description) VALUES (?,?,?,?,?)`, [name, slug, str(fd.get("description")), str(fd.get("meta_title")), str(fd.get("meta_description"))]);
  }
  refreshSite();
  return { ok: true, message: id ? "Tag updated" : "Tag added" };
}

export async function deleteTag(fd: FormData) {
  await requireAdmin();
  await run(`DELETE FROM post_tags WHERE tag_id = ?`, [Number(fd.get("id"))]);
  await run(`DELETE FROM tags WHERE id = ?`, [Number(fd.get("id"))]);
  refreshSite();
  redirect("/admin/tags");
}

export async function saveAuthor(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = Number(fd.get("id")) || undefined;
  const name = str(fd.get("name"));
  if (!name) return { ok: false, message: "Enter the author's name." };
  const old = id ? await queryOne<{ slug: string }>(`SELECT slug FROM authors WHERE id = ?`, [id]) : undefined;
  const slug = await uniqueSlug("authors", str(fd.get("slug")) || name, id);
  const vals = [name, slug, str(fd.get("job_title")), str(fd.get("bio")), str(fd.get("avatar")), str(fd.get("website")),
    str(fd.get("twitter")).replace(/^@/, ""), str(fd.get("linkedin")), str(fd.get("expertise"))];
  if (id) {
    await run(`UPDATE authors SET name=?, slug=?, job_title=?, bio=?, avatar=?, website=?, twitter=?, linkedin=?, expertise=? WHERE id=?`, [...vals, id]);
    if (old && old.slug !== slug) await addRedirect(`/author/${old.slug}`, `/author/${slug}`);
  } else {
    await run(`INSERT INTO authors (name, slug, job_title, bio, avatar, website, twitter, linkedin, expertise) VALUES (?,?,?,?,?,?,?,?,?)`, vals);
  }
  refreshSite();
  return { ok: true, message: id ? "Author updated" : "Author added" };
}

export async function deleteAuthor(fd: FormData) {
  await requireAdmin();
  await run(`UPDATE posts SET author_id = NULL WHERE author_id = ?`, [Number(fd.get("id"))]);
  await run(`DELETE FROM authors WHERE id = ?`, [Number(fd.get("id"))]);
  refreshSite();
  redirect("/admin/authors");
}

// ---------------------------------------------------------------- redirects
export async function saveRedirect(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  let source = str(fd.get("source"));
  const destination = str(fd.get("destination"));
  try {
    if (/^https?:\/\//i.test(source)) source = new URL(source).pathname;
  } catch {}
  source = "/" + source.replace(/^\/+|\/+$/g, "");
  if (source === "/") return { ok: false, message: "Enter the old path, for example /old-post." };
  if (!destination || !(destination.startsWith("/") || /^https?:\/\//i.test(destination))) {
    return { ok: false, message: "Destination must start with / or https://" };
  }
  if (source === destination) return { ok: false, message: "Source and destination are the same." };
  const code = str(fd.get("status_code")) === "302" ? 302 : 301;
  await run(
    `INSERT INTO redirects (source, destination, status_code) VALUES (?,?,?)
     ON CONFLICT(source) DO UPDATE SET destination = excluded.destination, status_code = excluded.status_code`,
    [source, destination, code],
  );
  refreshSite();
  return { ok: true, message: `Redirect added: ${source}` };
}

export async function deleteRedirect(fd: FormData) {
  await requireAdmin();
  await run(`DELETE FROM redirects WHERE id = ?`, [Number(fd.get("id"))]);
  refreshSite();
}

// ---------------------------------------------------------------- subscribers / media
export async function deleteSubscriber(fd: FormData) {
  await requireAdmin();
  await run(`DELETE FROM subscribers WHERE id = ?`, [Number(fd.get("id"))]);
  revalidatePath("/admin/subscribers");
}

export async function listMediaAction() {
  await requireAdmin();
  return adminMedia(120);
}

export async function updateMediaAlt(fd: FormData) {
  await requireAdmin();
  await run(`UPDATE media SET alt = ? WHERE id = ?`, [str(fd.get("alt")), Number(fd.get("id"))]);
  revalidatePath("/admin/media");
}

export async function deleteMedia(fd: FormData) {
  await requireAdmin();
  await run(`DELETE FROM media WHERE id = ?`, [Number(fd.get("id"))]);
  revalidatePath("/admin/media");
}

// ---------------------------------------------------------------- settings
export async function saveSettings(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const keys = Object.keys(DEFAULT_SETTINGS) as (keyof typeof DEFAULT_SETTINGS)[];
  for (const key of keys) {
    const isCheckbox = key === "noindexSite" || key === "blockAiBots";
    if (key === "indexNowKey") continue; // generated automatically
    if (!fd.has(key) && !isCheckbox) continue;
    let value = isCheckbox ? String(bool(fd.get(key))) : key === "adsTxt" || key === "robotsExtra" ? String(fd.get(key) ?? "").replace(/\r/g, "").trim() : str(fd.get(key));
    if (key === "yandexVerification" || key === "pinterestVerification") {
      const m = value.match(/content="([^"]+)"/);
      if (m) value = m[1];
    }
    if (key === "language" && !/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(value)) value = "en-US";
    if (key === "siteUrl") {
      value = value.replace(/\/+$/, "");
      if (!/^https?:\/\/[^\s]+$/i.test(value)) return { ok: false, message: "Site URL must start with https:// (for example https://www.example.com)." };
    }
    if (key === "twitterHandle") value = value.replace(/^@/, "");
    if (key === "googleVerification") {
      const m = value.match(/content="([^"]+)"/);
      if (m) value = m[1];
    }
    if (key === "bingVerification") {
      const m = value.match(/content="([^"]+)"/);
      if (m) value = m[1];
    }
    await run(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key, value]);
  }
  refreshSite();
  return { ok: true, message: "Settings saved" };
}

// ---------------------------------------------------------------- bulk SEO + tools
export interface BulkSeoRow {
  id: number;
  meta_title: string;
  meta_description: string;
  focus_keyword: string;
}

export async function saveBulkSeo(rows: BulkSeoRow[]): Promise<ActionResult> {
  await requireAdmin();
  for (const r of rows.slice(0, 500)) {
    await run(`UPDATE posts SET meta_title = ?, meta_description = ?, focus_keyword = ? WHERE id = ?`, [
      r.meta_title.trim(), r.meta_description.trim(), r.focus_keyword.trim(), Number(r.id),
    ]);
  }
  await rescoreAll();
  refreshSite();
  return { ok: true, message: `Saved ${rows.length} post${rows.length === 1 ? "" : "s"} and recalculated scores` };
}

export async function rescoreAction(): Promise<void> {
  await requireAdmin();
  await rescoreAll();
  revalidatePath("/admin", "layout");
}

export async function linkTargetsAction() {
  await requireAdmin();
  return adminLinkTargets();
}

/** Ask Bing/Yandex (IndexNow) to recrawl every published URL. */
export async function submitAllToIndexNow(): Promise<ActionResult> {
  await requireAdmin();
  const site = await getSettings();
  const posts = await query<{ slug: string }>(`SELECT slug FROM posts WHERE status = 'published' AND noindex = 0 AND published_at <= ?`, [new Date().toISOString()]);
  const cats = await query<{ slug: string }>(`SELECT slug FROM categories`);
  const res = await pingIndexNow(site.siteUrl, ["/", "/blog", ...posts.map((p) => `/blog/${p.slug}`), ...cats.map((c) => `/category/${c.slug}`)]);
  if (res === "sent") return { ok: true, message: `Submitted ${posts.length + cats.length + 2} URLs to Bing and Yandex.` };
  if (res === "skipped") return { ok: false, message: "Not sent: IndexNow only works on the live site (not on localhost or in development)." };
  return { ok: false, message: "IndexNow did not accept the request. Check that your site URL in Settings is the live address and try again." };
}
