import "server-only";
import { query, queryOne, run } from "./db";
import { analyzeSeo } from "./seo-analyzer";
import { stripHtml, countWords, readingTime } from "./utils";
import { parseFaqs } from "./seo";
import { DEFAULT_SETTINGS } from "./schema";
import type { Author, Category, MediaItem, Page, Post, Redirect, Tag } from "./types";

const plain = <T,>(r: unknown) => ({ ...(r as object) }) as T;
const plainAll = <T,>(rows: unknown[]) => rows.map((r) => plain<T>(r));

export async function adminListPosts(opts: { status?: string; q?: string; categoryId?: number } = {}) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (opts.status === "draft") where.push("p.status = 'draft'");
  if (opts.status === "published") {
    where.push("p.status = 'published' AND p.published_at <= ?");
    args.push(new Date().toISOString());
  }
  if (opts.status === "scheduled") {
    where.push("p.status = 'published' AND p.published_at > ?");
    args.push(new Date().toISOString());
  }
  if (opts.q) {
    where.push("(p.title LIKE ? OR p.focus_keyword LIKE ?)");
    args.push(`%${opts.q}%`, `%${opts.q}%`);
  }
  if (opts.categoryId) {
    where.push("p.category_id = ?");
    args.push(opts.categoryId);
  }
  const rows = await query(
    `SELECT p.id, p.title, p.slug, p.status, p.published_at, p.updated_at, p.seo_score, p.focus_keyword, p.word_count,
            p.meta_description, p.featured_image, p.noindex, p.is_featured,
            c.name AS category_name, c.color AS category_color, a.name AS author_name
     FROM posts p LEFT JOIN categories c ON c.id = p.category_id LEFT JOIN authors a ON a.id = p.author_id
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY COALESCE(p.published_at, p.updated_at) DESC`,
    args,
  );
  return plainAll<Post>(rows);
}

export async function adminGetPost(id: number) {
  const row = await queryOne(`SELECT * FROM posts WHERE id = ?`, [id]);
  if (!row) return undefined;
  const tags = await query<{ name: string }>(
    `SELECT t.name FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ? ORDER BY t.name`,
    [id],
  );
  return { post: plain<Post>(row), tags: tags.map((t) => String(t.name)) };
}

export async function adminOtherKeywords(excludeId?: number) {
  const rows = await query<{ focus_keyword: string }>(
    `SELECT focus_keyword FROM posts WHERE focus_keyword != '' AND id != ?`,
    [excludeId ?? -1],
  );
  return rows.map((r) => String(r.focus_keyword));
}

export async function adminCategories() {
  return plainAll<Category>(
    await query(`SELECT c.*, (SELECT COUNT(*) FROM posts p WHERE p.category_id = c.id) AS post_count FROM categories c ORDER BY c.sort_order, c.name`),
  );
}
export async function adminTags() {
  return plainAll<Tag>(
    await query(`SELECT t.*, (SELECT COUNT(*) FROM post_tags pt WHERE pt.tag_id = t.id) AS post_count FROM tags t ORDER BY t.name`),
  );
}
export async function adminAuthors() {
  return plainAll<Author>(
    await query(`SELECT a.*, (SELECT COUNT(*) FROM posts p WHERE p.author_id = a.id) AS post_count FROM authors a ORDER BY a.name`),
  );
}
export async function adminPages() {
  return plainAll<Page>(await query(`SELECT * FROM pages ORDER BY title`));
}
export async function adminGetPage(id: number) {
  const row = await queryOne(`SELECT * FROM pages WHERE id = ?`, [id]);
  return row ? plain<Page>(row) : undefined;
}
export async function adminMedia(limit = 200) {
  return plainAll<MediaItem>(
    await query(`SELECT id, filename, mime, size, width, height, alt, created_at FROM media ORDER BY id DESC LIMIT ?`, [limit]),
  );
}
export async function adminRedirects() {
  return plainAll<Redirect>(await query(`SELECT * FROM redirects ORDER BY id DESC`));
}
export async function adminSubscribers() {
  return plainAll<{ id: number; email: string; created_at: string }>(await query(`SELECT * FROM subscribers ORDER BY id DESC`));
}

export async function adminStats() {
  const now = new Date().toISOString();
  const one = async (sql: string, args: (string | number)[] = []) => Number((await queryOne<{ n: number }>(sql, args))?.n ?? 0);
  return {
    published: await one(`SELECT COUNT(*) n FROM posts WHERE status='published' AND published_at <= ?`, [now]),
    scheduled: await one(`SELECT COUNT(*) n FROM posts WHERE status='published' AND published_at > ?`, [now]),
    drafts: await one(`SELECT COUNT(*) n FROM posts WHERE status='draft'`),
    subscribers: await one(`SELECT COUNT(*) n FROM subscribers`),
    avgScore: await one(`SELECT COALESCE(ROUND(AVG(seo_score)),0) n FROM posts WHERE status='published'`),
    missingMeta: await one(`SELECT COUNT(*) n FROM posts WHERE status='published' AND meta_description = ''`),
    missingKeyword: await one(`SELECT COUNT(*) n FROM posts WHERE status='published' AND focus_keyword = ''`),
    missingImage: await one(`SELECT COUNT(*) n FROM posts WHERE status='published' AND featured_image = ''`),
    thin: await one(`SELECT COUNT(*) n FROM posts WHERE status='published' AND word_count < 300`),
    lowScore: await one(`SELECT COUNT(*) n FROM posts WHERE status='published' AND seo_score < 50`),
    duplicateKeywords: await one(
      `SELECT COUNT(*) n FROM (SELECT LOWER(focus_keyword) k FROM posts WHERE focus_keyword != '' GROUP BY k HAVING COUNT(*) > 1)`,
    ),
    redirects: await one(`SELECT COUNT(*) n FROM redirects`),
  };
}

export interface SeoContext {
  otherKeywords: string[];
  otherTitles: string[];
  otherDescriptions: string[];
}

/** Keywords, titles and descriptions used by every other post (for uniqueness checks). */
export async function adminSeoContext(excludeId?: number): Promise<SeoContext> {
  const rows = await query<{ focus_keyword: string; title: string; meta_title: string; meta_description: string }>(
    `SELECT focus_keyword, title, meta_title, meta_description FROM posts WHERE id != ?`,
    [excludeId ?? -1],
  );
  return {
    otherKeywords: rows.map((r) => String(r.focus_keyword)).filter(Boolean),
    otherTitles: rows.map((r) => String(r.meta_title || r.title)).filter(Boolean),
    otherDescriptions: rows.map((r) => String(r.meta_description)).filter(Boolean),
  };
}

export async function imageWidth(src: string): Promise<number> {
  const m = src.match(/^\/media\/([^/?]+)$/);
  if (!m) return 0;
  const row = await queryOne<{ width: number }>(`SELECT width FROM media WHERE filename = ?`, [m[1]]);
  return Number(row?.width ?? 0);
}

type Scorable = Pick<
  Post,
  "title" | "meta_title" | "meta_description" | "slug" | "focus_keyword" | "content" | "excerpt" | "featured_image" | "featured_image_alt" | "faqs" | "key_takeaways" | "secondary_keywords"
>;

/** Server-side SEO score + word count for a post. The editor runs the same analysis live in the browser. */
export async function scorePost(post: Scorable, excludeId?: number) {
  const [ctx, width, site] = await Promise.all([
    adminSeoContext(excludeId),
    imageWidth(post.featured_image),
    queryOne<{ value: string }>(`SELECT value FROM settings WHERE key = 'siteUrl'`),
  ]);
  const faqs = parseFaqs(post.faqs);
  const seo = analyzeSeo({
    title: post.title,
    metaTitle: post.meta_title,
    metaDescription: post.meta_description,
    slug: post.slug,
    focusKeyword: post.focus_keyword,
    content: post.content,
    excerpt: post.excerpt,
    featuredImage: post.featured_image,
    featuredImageAlt: post.featured_image_alt,
    featuredImageWidth: width,
    siteUrl: String(site?.value ?? DEFAULT_SETTINGS.siteUrl),
    secondaryKeywords: post.secondary_keywords.split(",").map((k) => k.trim()).filter(Boolean),
    faqs,
    keyTakeaways: post.key_takeaways,
    ...ctx,
  });
  const words = countWords([stripHtml(post.content), ...faqs.map((f) => `${f.q} ${f.a}`), post.key_takeaways].join(" "));
  return { score: seo.score, words, readingTime: readingTime(words), result: seo };
}

/** Recalculate the stored score of every post (after bulk edits, or when the checks change). */
export async function rescoreAll() {
  const rows = await query(`SELECT * FROM posts`);
  for (const r of rows) {
    const p = plain<Post>(r);
    const sc = await scorePost(p, p.id);
    await run(`UPDATE posts SET seo_score = ?, word_count = ?, reading_time = ? WHERE id = ?`, [sc.score, sc.words, sc.readingTime, p.id]);
  }
}

// ---- internal link graph ---------------------------------------------------
export interface LinkAudit {
  orphans: { id: number; title: string; slug: string }[];
  broken: { id: number; title: string; href: string }[];
  noInternal: { id: number; title: string }[];
}

export async function adminLinkAudit(): Promise<LinkAudit> {
  const now = new Date().toISOString();
  const posts = await query<{ id: number; title: string; slug: string; content: string; status: string; published_at: string | null }>(
    `SELECT id, title, slug, content, status, published_at FROM posts`,
  );
  const live = posts.filter((p) => p.status === "published" && p.published_at && String(p.published_at) <= now);
  const paths = new Set<string>(["/", "/blog", "/search", "/feed.xml", "/sitemap.xml"]);
  live.forEach((p) => paths.add(`/blog/${p.slug}`));
  for (const [table, prefix] of [["categories", "/category/"], ["tags", "/tag/"], ["authors", "/author/"], ["pages", "/"]] as const) {
    (await query<{ slug: string }>(`SELECT slug FROM ${table}`)).forEach((r) => paths.add(prefix + r.slug));
  }
  (await query<{ source: string }>(`SELECT source FROM redirects`)).forEach((r) => paths.add(String(r.source)));
  let host = "";
  const site = await queryOne<{ value: string }>(`SELECT value FROM settings WHERE key = 'siteUrl'`);
  try {
    host = new URL(String(site?.value ?? "")).origin;
  } catch {}

  const inbound = new Map<string, number>();
  const broken: LinkAudit["broken"] = [];
  const noInternal: LinkAudit["noInternal"] = [];
  for (const p of live) {
    let internal = 0;
    for (const m of String(p.content).matchAll(/<a[^>]*href="([^"]+)"/gi)) {
      let href = m[1];
      if (host && href.startsWith(host)) href = href.slice(host.length) || "/";
      if (!href.startsWith("/") || href.startsWith("/media/")) continue;
      const path = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
      internal++;
      if (!paths.has(path)) broken.push({ id: Number(p.id), title: String(p.title), href: m[1] });
      else if (path !== `/blog/${p.slug}`) inbound.set(path, (inbound.get(path) ?? 0) + 1);
    }
    if (!internal) noInternal.push({ id: Number(p.id), title: String(p.title) });
  }
  const orphans = live.filter((p) => !inbound.get(`/blog/${p.slug}`)).map((p) => ({ id: Number(p.id), title: String(p.title), slug: String(p.slug) }));
  return { orphans, broken, noInternal };
}

/** Posts that can be linked to from the editor's internal-link picker. */
export async function adminLinkTargets() {
  const rows = await query<{ id: number; title: string; slug: string; focus_keyword: string }>(
    `SELECT id, title, slug, focus_keyword FROM posts WHERE status = 'published' ORDER BY published_at DESC`,
  );
  return rows.map((r) => ({ id: Number(r.id), title: String(r.title), path: `/blog/${r.slug}`, keyword: String(r.focus_keyword) }));
}
