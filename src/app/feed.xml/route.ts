import { getPublishedPosts, getSettings } from "@/lib/data";
import { query } from "@/lib/db";
import { renderContent } from "@/lib/content";
import { absoluteUrl, escapeXml } from "@/lib/utils";

export const revalidate = 600;

export async function GET() {
  const s = await getSettings();
  const posts = (await getPublishedPosts({ limit: 30 })).filter((p) => !p.noindex);
  const bodies = new Map<number, string>();
  if (posts.length) {
    const rows = await query<{ id: number; content: string }>(`SELECT id, content FROM posts WHERE id IN (${posts.map(() => "?").join(",")})`, posts.map((p) => p.id));
    for (const r of rows) {
      // Absolute URLs so images and links work inside feed readers.
      const html = renderContent(String(r.content), s.siteUrl).html.replace(/(href|src)="\//g, `$1="${s.siteUrl}/`);
      bodies.set(Number(r.id), html.replace(/]]>/g, "]]&gt;"));
    }
  }
  const items = posts
    .map((p) => {
      const url = absoluteUrl(s.siteUrl, `/blog/${p.slug}`);
      return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(p.published_at ?? p.created_at).toUTCString()}</pubDate>
      ${p.author_name ? `<dc:creator>${escapeXml(p.author_name)}</dc:creator>` : ""}
      ${p.category_name ? `<category>${escapeXml(p.category_name)}</category>` : ""}
      <description>${escapeXml(p.meta_description || p.excerpt)}</description>
      <content:encoded><![CDATA[${bodies.get(p.id) ?? ""}]]></content:encoded>
      ${p.featured_image ? `<enclosure url="${escapeXml(absoluteUrl(s.siteUrl, p.featured_image))}" type="image/webp" length="0" />` : ""}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(s.siteName)}</title>
    <link>${s.siteUrl}</link>
    <description>${escapeXml(s.siteDescription)}</description>
    <language>${(s.language || "en-US").toLowerCase()}</language>
    <lastBuildDate>${new Date(posts[0]?.updated_at ?? Date.now()).toUTCString()}</lastBuildDate>
    <atom:link href="${s.siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, s-maxage=600, stale-while-revalidate=86400" },
  });
}
