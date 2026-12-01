import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getFeaturedPosts, getPublishedPosts, getSettings } from "@/lib/data";
import { organizationLd, pageMetadata, websiteLd, collectionLd } from "@/lib/seo";
import { CompactPost, LeadPost, PostGrid } from "@/components/site/PostCards";
import JsonLd from "@/components/JsonLd";

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return pageMetadata({
    settings: s,
    title: `${s.siteName} ${s.titleSeparator} ${s.tagline}`,
    absoluteTitle: true,
    description: s.siteDescription,
    path: "/",
  });
}

export default async function HomePage() {
  const s = await getSettings();
  const [featured] = await getFeaturedPosts(1);
  const latest = await getPublishedPosts({ limit: 4, excludeIds: featured ? [featured.id] : [] });
  const categories = (await getCategories()).filter((c) => (c.post_count ?? 0) > 0);
  const sections = await Promise.all(
    categories.map(async (c) => ({ category: c, posts: await getPublishedPosts({ categoryId: c.id, limit: 3 }) })),
  );

  return (
    <>
      <JsonLd
        data={[
          organizationLd(s),
          websiteLd(s),
          collectionLd(s, s.siteName, s.siteDescription, "/", [featured, ...latest].filter(Boolean)),
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section aria-labelledby="home-title" className="grid gap-6 border-b border-line pt-12 pb-10 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:pt-16">
          <h1 id="home-title" className="text-display font-extrabold text-balance">
            {s.homeHeroTitle}
          </h1>
          <p className="max-w-md font-serif text-lg leading-relaxed text-ink-2 lg:justify-self-end lg:pb-2">{s.homeHeroText}</p>
        </section>

        {featured ? (
          <section aria-label="Featured and latest articles" className="grid gap-12 py-12 lg:grid-cols-[1.55fr_1fr] lg:gap-14">
            <LeadPost post={featured} />
            <div>
              <div className="flex items-baseline justify-between border-b-2 border-ink pb-3">
                <h2 className="text-lg font-bold">Latest articles</h2>
                <Link href="/blog" className="text-sm font-semibold text-brand hover:underline underline-offset-4">
                  View all
                </Link>
              </div>
              <div className="divide-y divide-line">
                {latest.map((p) => (
                  <div key={p.id} className="py-5">
                    <CompactPost post={p} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <p className="py-24 text-center text-lg text-ink-2">No articles yet. Publish your first post from the admin panel.</p>
        )}

        {sections.map(({ category, posts }) => (
          <section key={category.id} aria-labelledby={`cat-${category.slug}`} className="border-t border-line py-14">
            <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex gap-4">
                <span className="w-2 shrink-0 rounded-full" style={{ background: category.color }} aria-hidden="true" />
                <div>
                  <h2 id={`cat-${category.slug}`} className="text-3xl font-bold tracking-[-0.02em]">
                    {category.name}
                  </h2>
                  {category.description ? <p className="mt-1 max-w-xl text-ink-2">{category.description}</p> : null}
                </div>
              </div>
              <Link href={`/category/${category.slug}`} className="shrink-0 font-semibold text-brand hover:underline underline-offset-4">
                All {category.name.toLowerCase()} articles
              </Link>
            </div>
            <PostGrid posts={posts} />
          </section>
        ))}
      </div>
    </>
  );
}
