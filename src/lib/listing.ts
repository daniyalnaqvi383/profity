import "server-only";
import { countPublishedPosts, getPublishedPosts, getSettings, type PostFilter } from "./data";

export async function loadListing(filter: PostFilter, pageParam?: string) {
  const s = await getSettings();
  const perPage = Math.max(3, Math.min(48, parseInt(s.postsPerPage, 10) || 9));
  const page = pageParam === undefined ? 1 : Number(pageParam);
  if (!Number.isInteger(page) || page < 1) return null;
  const total = await countPublishedPosts(filter);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  if (page > totalPages) return null;
  // /x/page/1 duplicates /x: treat as not found so it is never indexed separately.
  if (pageParam !== undefined && page === 1) return null;
  const posts = await getPublishedPosts({ ...filter, limit: perPage, offset: (page - 1) * perPage });
  return { posts, page, totalPages, total, settings: s };
}

export async function listingStaticPages(filter: PostFilter) {
  const s = await getSettings();
  const perPage = Math.max(3, Math.min(48, parseInt(s.postsPerPage, 10) || 9));
  const total = await countPublishedPosts(filter);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => String(i + 2));
}
