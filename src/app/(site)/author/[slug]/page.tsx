import type { Metadata } from "next";
import Image from "next/image";
import { getAuthorBySlug, getAuthors, getPublishedPosts, getSettings, redirectOrNotFound } from "@/lib/data";
import { breadcrumbLd, pageMetadata, personLd } from "@/lib/seo";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import { PostGrid } from "@/components/site/PostCards";
import JsonLd from "@/components/JsonLd";

export const revalidate = 600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getAuthors()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [s, a] = await Promise.all([getSettings(), getAuthorBySlug(slug)]);
  if (!a) return { title: "Author not found", robots: { index: false } };
  return pageMetadata({
    settings: s,
    title: `${a.name}${a.job_title ? `, ${a.job_title}` : ""}`,
    description: a.bio || `Articles written by ${a.name} for ${s.siteName}.`,
    path: `/author/${a.slug}`,
    image: a.avatar || undefined,
    type: "profile",
  });
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) return redirectOrNotFound(`/author/${slug}`);
  const s = await getSettings();
  const posts = await getPublishedPosts({ authorId: author.id, limit: 60 });
  const crumbs = [{ name: "Home", path: "/" }, { name: "Authors", path: "/blog" }, { name: author.name, path: `/author/${author.slug}` }];
  const links = [
    { label: "Website", href: author.website },
    { label: "LinkedIn", href: author.linkedin },
    { label: "X (Twitter)", href: author.twitter ? `https://x.com/${author.twitter.replace(/^@/, "")}` : "" },
  ].filter((l) => l.href);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          {
            "@type": "ProfilePage",
            url: `${s.siteUrl}/author/${author.slug}`,
            mainEntity: personLd(s, author),
          },
          breadcrumbLd(s, crumbs),
        ]}
      />
      <header className="border-b border-line pb-10 pt-8">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center">
          {author.avatar ? (
            <Image src={author.avatar} alt={author.name} width={128} height={128} className="h-28 w-28 rounded-full sm:h-32 sm:w-32" preload />
          ) : null}
          <div>
            <h1 className="text-[clamp(2.25rem,1.5rem+2.6vw,3.4rem)] font-extrabold leading-[1.04] tracking-[-0.025em]">{author.name}</h1>
            {author.job_title ? <p className="mt-2 text-lg font-medium text-ink-2">{author.job_title}</p> : null}
            {author.bio ? <p className="mt-4 max-w-2xl font-serif text-lg leading-relaxed text-ink-2">{author.bio}</p> : null}
            {author.expertise ? (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Areas of expertise">
                {author.expertise.split(",").map((x) => x.trim()).filter(Boolean).map((x) => (
                  <li key={x} className="rounded-full bg-surface px-3 py-1 text-sm font-medium text-ink-2">{x}</li>
                ))}
              </ul>
            ) : null}
            {links.length ? (
              <ul className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
                {links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target="_blank" rel="noopener me" className="text-brand hover:underline underline-offset-4">{l.label}</a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </header>
      <h2 className="pt-12 pb-8 text-2xl font-bold">Articles by {author.name}</h2>
      {posts.length ? <PostGrid posts={posts} /> : <p className="text-ink-2">No published articles yet.</p>}
    </div>
  );
}
