import "server-only";
import { cache } from "react";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { query, queryOne, run } from "./db";
import { DEFAULT_SETTINGS, type SiteSettings } from "./schema";
import type { Author, Category, Page, Post, PostSummary, Tag } from "./types";

// Row objects from libSQL are not plain objects; copy them so they can cross
// the server/client boundary.
function plain<T>(row: unknown): T {
  return { ...(row as object) } as T;
}
function plainAll<T>(rows: unknown[]): T[] {
  return rows.map((r) => plain<T>(r));
}

const nowIso = () => new Date().toISOString();

// ---------------------------------------------------------------- settings
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const rows = await query<{ key: string; value: string }>("SELECT key, value FROM settings");
  const s: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) s[r.key] = r.value;
  if (process.env.NEXT_PUBLIC_SITE_URL) s.siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  s.siteUrl = s.siteUrl.replace(/\/+$/, "");
  return s as SiteSettings;
});

// ---------------------------------------------------------------- posts
const POST_SUMMARY_COLS = `
  p.id, p.title, p.slug, p.excerpt, p.featured_image, p.featured_image_alt, p.category_id, p.author_id,
  p.status, p.is_featured, p.published_at, p.created_at, p.updated_at, p.meta_title, p.meta_description,
  p.focus_keyword, p.canonical_url, p.noindex, p.og_title, p.og_description, p.og_image, p.word_count,
  p.reading_time, p.seo_score, p.faqs, p.key_takeaways, p.schema_type, p.secondary_keywords, p.nofollow,
  c.name AS category_name, c.slug AS category_slug, c.color AS category_color,
  a.name AS author_name, a.slug AS author_slug, a.avatar AS author_avatar, a.job_title AS author_job_title`;

const JOINS = `FROM posts p
  LEFT JOIN categories c ON c.id = p.category_id
  LEFT JOIN authors a ON a.id = p.author_id`;

const PUBLISHED = `p.status = 'published' AND p.published_at IS NOT NULL AND p.published_at <= ?`;

export interface PostFilter {
  categoryId?: number;
  tagId?: number;
  authorId?: number;
  excludeIds?: number[];
  limit?: number;
  offset?: number;
}

function buildFilter(f: PostFilter) {
  const where = [PUBLISHED];
  const args: (string | number)[] = [nowIso()];
  if (f.categoryId) {
    where.push("p.category_id = ?");
    args.push(f.categoryId);
  }
  if (f.authorId) {
    where.push("p.author_id = ?");
    args.push(f.authorId);
  }
  if (f.tagId) {
    where.push("p.id IN (SELECT post_id FROM post_tags WHERE tag_id = ?)");
    args.push(f.tagId);
  }
  if (f.excludeIds?.length) {
    where.push(`p.id NOT IN (${f.excludeIds.map(() => "?").join(",")})`);
    args.push(...f.excludeIds);
  }
  return { where: where.join(" AND "), args };
}

export async function getPublishedPosts(f: PostFilter = {}): Promise<PostSummary[]> {
  const { where, args } = buildFilter(f);
  const rows = await query(
    `SELECT ${POST_SUMMARY_COLS} ${JOINS} WHERE ${where} ORDER BY p.published_at DESC LIMIT ? OFFSET ?`,
    [...args, f.limit ?? 1000, f.offset ?? 0],
  );
  return plainAll<PostSummary>(rows);
}

export async function countPublishedPosts(f: PostFilter = {}): Promise<number> {
  const { where, args } = buildFilter(f);
  const row = await queryOne<{ n: number }>(`SELECT COUNT(*) AS n ${JOINS} WHERE ${where}`, args);
  return Number(row?.n ?? 0);
}

export const getPostBySlug = cache(async (slug: string): Promise<Post | undefined> => {
  const row = await queryOne(
    `SELECT ${POST_SUMMARY_COLS}, p.content ${JOINS} WHERE p.slug = ? AND ${PUBLISHED}`,
    [slug, nowIso()],
  );
  return row ? plain<Post>(row) : undefined;
});

export async function getFeaturedPosts(limit = 1): Promise<PostSummary[]> {
  const rows = await query(
    `SELECT ${POST_SUMMARY_COLS} ${JOINS} WHERE ${PUBLISHED}
     ORDER BY p.is_featured DESC, p.published_at DESC LIMIT ?`,
    [nowIso(), limit],
  );
  return plainAll<PostSummary>(rows);
}

export async function getPostTags(postId: number): Promise<Tag[]> {
  const rows = await query(
    `SELECT t.* FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ? ORDER BY t.name`,
    [postId],
  );
  return plainAll<Tag>(rows);
}

export async function getRelatedPosts(post: Pick<Post, "id" | "category_id">, limit = 3): Promise<PostSummary[]> {
  // Score by shared tags (x2) and same category (x1).
  const rows = await query(
    `SELECT ${POST_SUMMARY_COLS},
       ((SELECT COUNT(*) FROM post_tags pt1 JOIN post_tags pt2 ON pt1.tag_id = pt2.tag_id
          WHERE pt1.post_id = p.id AND pt2.post_id = ?) * 2
        + (CASE WHEN p.category_id = ? THEN 1 ELSE 0 END)) AS rel
     ${JOINS} WHERE ${PUBLISHED} AND p.id != ?
     ORDER BY rel DESC, p.published_at DESC LIMIT ?`,
    [post.id, post.category_id ?? -1, nowIso(), post.id, limit],
  );
  return plainAll<PostSummary>(rows);
}

export async function getAdjacentPosts(post: Pick<Post, "published_at">) {
  const now = nowIso();
  const prev = await queryOne(
    `SELECT p.title, p.slug FROM posts p WHERE ${PUBLISHED} AND p.published_at < ? ORDER BY p.published_at DESC LIMIT 1`,
    [now, post.published_at],
  );
  const next = await queryOne(
    `SELECT p.title, p.slug FROM posts p WHERE ${PUBLISHED} AND p.published_at > ? ORDER BY p.published_at ASC LIMIT 1`,
    [now, post.published_at],
  );
  return {
    prev: prev ? plain<{ title: string; slug: string }>(prev) : null,
    next: next ? plain<{ title: string; slug: string }>(next) : null,
  };
}

export async function searchPosts(q: string, limit = 30): Promise<PostSummary[]> {
  const term = `%${q.replace(/[%_]/g, "")}%`;
  const rows = await query(
    `SELECT ${POST_SUMMARY_COLS} ${JOINS} WHERE ${PUBLISHED}
       AND (p.title LIKE ? OR p.excerpt LIKE ? OR p.content LIKE ? OR p.focus_keyword LIKE ?)
     ORDER BY (CASE WHEN p.title LIKE ? THEN 0 ELSE 1 END), p.published_at DESC LIMIT ?`,
    [nowIso(), term, term, term, term, term, limit],
  );
  return plainAll<PostSummary>(rows);
}

// ---------------------------------------------------------------- taxonomy
export const getCategories = cache(async (): Promise<Category[]> => {
  const rows = await query(
    `SELECT c.*, (SELECT COUNT(*) FROM posts p WHERE p.category_id = c.id AND ${PUBLISHED}) AS post_count
     FROM categories c ORDER BY c.sort_order, c.name`,
    [nowIso()],
  );
  return plainAll<Category>(rows);
});

export const getCategoryBySlug = cache(async (slug: string): Promise<Category | undefined> => {
  const row = await queryOne(`SELECT * FROM categories WHERE slug = ?`, [slug]);
  return row ? plain<Category>(row) : undefined;
});

export async function getTags(): Promise<Tag[]> {
  const rows = await query(
    `SELECT t.*, (SELECT COUNT(*) FROM post_tags pt JOIN posts p ON p.id = pt.post_id
                  WHERE pt.tag_id = t.id AND ${PUBLISHED}) AS post_count
     FROM tags t ORDER BY t.name`,
    [nowIso()],
  );
  return plainAll<Tag>(rows);
}

export const getTagBySlug = cache(async (slug: string): Promise<Tag | undefined> => {
  const row = await queryOne(`SELECT * FROM tags WHERE slug = ?`, [slug]);
  return row ? plain<Tag>(row) : undefined;
});

export async function getAuthors(): Promise<Author[]> {
  const rows = await query(
    `SELECT a.*, (SELECT COUNT(*) FROM posts p WHERE p.author_id = a.id AND ${PUBLISHED}) AS post_count
     FROM authors a ORDER BY a.name`,
    [nowIso()],
  );
  return plainAll<Author>(rows);
}

export const getAuthorBySlug = cache(async (slug: string): Promise<Author | undefined> => {
  const row = await queryOne(`SELECT * FROM authors WHERE slug = ?`, [slug]);
  return row ? plain<Author>(row) : undefined;
});

export const getAuthorById = cache(async (id: number): Promise<Author | undefined> => {
  const row = await queryOne(`SELECT * FROM authors WHERE id = ?`, [id]);
  return row ? plain<Author>(row) : undefined;
});

// ---------------------------------------------------------------- pages
export const getPageBySlug = cache(async (slug: string): Promise<Page | undefined> => {
  const row = await queryOne(`SELECT * FROM pages WHERE slug = ? AND status = 'published'`, [slug]);
  return row ? plain<Page>(row) : undefined;
});

export const getFooterPages = cache(async (): Promise<Pick<Page, "title" | "slug">[]> => {
  const rows = await query(`SELECT title, slug FROM pages WHERE status = 'published' AND show_in_footer = 1 ORDER BY title`);
  return plainAll(rows);
});

export async function getAllPublishedPages(): Promise<Page[]> {
  return plainAll<Page>(await query(`SELECT * FROM pages WHERE status = 'published'`));
}

// ---------------------------------------------------------------- redirects
export async function findRedirect(path: string) {
  const clean = "/" + path.replace(/^\/+|\/+$/g, "");
  const row = await queryOne<{ id: number; destination: string; status_code: number }>(
    `SELECT id, destination, status_code FROM redirects WHERE source = ? OR source = ?`,
    [clean, clean + "/"],
  );
  if (!row) return null;
  await run(`UPDATE redirects SET hits = hits + 1 WHERE id = ?`, [row.id]).catch(() => {});
  return { destination: row.destination, permanent: Number(row.status_code) !== 302 };
}

/** Follow a stored redirect for this path if one exists, otherwise render the 404 page. */
export async function redirectOrNotFound(path: string): Promise<never> {
  const r = await findRedirect(path);
  if (r) {
    if (r.permanent) permanentRedirect(r.destination);
    redirect(r.destination);
  }
  notFound();
}

/** Width/height of uploaded images, keyed by filename. */
export async function getMediaDims(filenames: string[]) {
  const map = new Map<string, { width: number; height: number }>();
  const unique = Array.from(new Set(filenames)).slice(0, 100);
  if (!unique.length) return map;
  const rows = await query<{ filename: string; width: number; height: number }>(
    `SELECT filename, width, height FROM media WHERE filename IN (${unique.map(() => "?").join(",")})`,
    unique,
  );
  for (const r of rows) map.set(String(r.filename), { width: Number(r.width), height: Number(r.height) });
  return map;
}
