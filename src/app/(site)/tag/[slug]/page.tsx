import type { Metadata } from "next";
import { countPublishedPosts, getPublishedPosts, getSettings, getTagBySlug, getTags, redirectOrNotFound } from "@/lib/data";
import { breadcrumbLd, collectionLd, pageMetadata } from "@/lib/seo";
import ListingHeader from "@/components/site/ListingHeader";
import { PostGrid } from "@/components/site/PostCards";
import JsonLd from "@/components/JsonLd";

export const revalidate = 600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getTags()).filter((t) => (t.post_count ?? 0) > 0).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [s, tag] = await Promise.all([getSettings(), getTagBySlug(slug)]);
  if (!tag) return { title: "Topic not found", robots: { index: false } };
  const count = await countPublishedPosts({ tagId: tag.id });
  return pageMetadata({
    settings: s,
    title: tag.meta_title || `${tag.name} Articles`,
    description: tag.meta_description || tag.description || `Articles about ${tag.name} from ${s.siteName}: guides, examples and expert advice.`,
    path: `/tag/${tag.slug}`,
    // Tag archives with a single post are thin, near-duplicate pages: keep them out of the index.
    noindex: count < 2,
  });
}

export default async function TagPage({ params }: Props) {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) return redirectOrNotFound(`/tag/${slug}`);
  const s = await getSettings();
  const posts = await getPublishedPosts({ tagId: tag.id, limit: 48 });
  const crumbs = [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: tag.name, path: `/tag/${tag.slug}` }];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <JsonLd data={[collectionLd(s, tag.name, tag.description, `/tag/${tag.slug}`, posts), breadcrumbLd(s, crumbs)]} />
      <ListingHeader crumbs={crumbs} eyebrow="Topic" title={tag.name} description={tag.description}>
        <p className="mt-4 text-sm text-ink-3">{posts.length} {posts.length === 1 ? "article" : "articles"}</p>
      </ListingHeader>
      <div className="pt-12">
        <PostGrid posts={posts} headingLevel={2} />
      </div>
    </div>
  );
}
