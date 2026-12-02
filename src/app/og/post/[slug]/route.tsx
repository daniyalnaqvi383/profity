import { getPostBySlug, getSettings } from "@/lib/data";
import { ogCard } from "@/lib/og";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const [s, post] = await Promise.all([getSettings(), getPostBySlug(slug)]);
  if (!post) return new Response("Not found", { status: 404 });
  return ogCard({
    title: post.og_title || post.title,
    kicker: post.category_name ?? undefined,
    siteName: s.siteName,
    color: post.category_color || "#0b57d0",
    meta: [post.author_name, `${post.reading_time} min read`].filter(Boolean).join("  /  "),
  });
}
