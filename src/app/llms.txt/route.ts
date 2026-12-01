import { getCategories, getPublishedPosts, getSettings } from "@/lib/data";

export const revalidate = 600;

// llms.txt: a plain-language index of the site for AI assistants and answer engines.
export async function GET() {
  const s = await getSettings();
  const [posts, categories] = await Promise.all([getPublishedPosts({ limit: 200 }), getCategories()]);
  const lines = [
    `# ${s.siteName}`,
    "",
    `> ${s.siteDescription}`,
    "",
    ...categories
      .filter((c) => (c.post_count ?? 0) > 0)
      .flatMap((c) => [
        `## ${c.name}`,
        "",
        ...posts
          .filter((p) => p.category_id === c.id && !p.noindex)
          .map((p) => `- [${p.title}](${s.siteUrl}/blog/${p.slug}): ${p.meta_description || p.excerpt}`),
        "",
      ]),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
