import type { MetadataRoute } from "next";
import { getAllPublishedPages, getAuthors, getCategories, getPublishedPosts, getSettings, getTags } from "@/lib/data";
import { absoluteUrl } from "@/lib/utils";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await getSettings();
  if (s.noindexSite === "1") return [];
  const u = (p: string) => absoluteUrl(s.siteUrl, p);
  const [posts, categories, tags, authors, pages] = await Promise.all([
    getPublishedPosts(),
    getCategories(),
    getTags(),
    getAuthors(),
    getAllPublishedPages(),
  ]);
  const indexable = posts.filter((p) => !p.noindex && (!p.canonical_url || p.canonical_url.includes(`/blog/${p.slug}`)));
  const latest = indexable[0]?.updated_at ?? new Date().toISOString();

  const latestIn = (pred: (p: (typeof posts)[number]) => boolean) =>
    indexable.filter(pred).reduce<string | undefined>((m, p) => (!m || p.updated_at > m ? p.updated_at : m), undefined);

  return [
    { url: u("/"), lastModified: latest, changeFrequency: "daily", priority: 1 },
    { url: u("/blog"), lastModified: latest, changeFrequency: "daily", priority: 0.9 },
    ...indexable.map((p) => ({
      url: u(`/blog/${p.slug}`),
      lastModified: p.updated_at,
      changeFrequency: "weekly" as const,
      priority: p.is_featured ? 0.9 : 0.8,
      images: p.featured_image ? [u(p.featured_image)] : undefined,
    })),
    ...categories
      .filter((c) => (c.post_count ?? 0) > 0)
      .map((c) => ({ url: u(`/category/${c.slug}`), lastModified: latestIn((p) => p.category_id === c.id), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...tags
      .filter((t) => (t.post_count ?? 0) >= 2)
      .map((t) => ({ url: u(`/tag/${t.slug}`), changeFrequency: "weekly" as const, priority: 0.4 })),
    ...authors
      .filter((a) => (a.post_count ?? 0) > 0)
      .map((a) => ({ url: u(`/author/${a.slug}`), lastModified: latestIn((p) => p.author_id === a.id), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...pages
      .filter((p) => !p.noindex)
      .map((p) => ({ url: u(`/${p.slug}`), lastModified: p.updated_at, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
