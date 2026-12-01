import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import {
  findRedirect, getAdjacentPosts, getAuthorById, getMediaDims, getPostBySlug, getPostTags, getPublishedPosts, getRelatedPosts, getSettings,
} from "@/lib/data";
import { localImageFiles, renderContent } from "@/lib/content";
import { articleLd, breadcrumbLd, faqLd, pageMetadata, parseFaqs, postDescription, postShareImage } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import CoverImage from "@/components/site/CoverImage";
import { PostCard } from "@/components/site/PostCards";
import { ReadingProgress, ShareButtons, TableOfContents } from "@/components/site/ArticleExtras";

export const revalidate = 600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [s, post] = await Promise.all([getSettings(), getPostBySlug(slug)]);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const tags = await getPostTags(post.id);
  const author = post.author_id ? await getAuthorById(post.author_id) : undefined;
  const base = pageMetadata({
    settings: s,
    title: post.meta_title || post.title,
    description: postDescription(post),
    path: `/blog/${post.slug}`,
    image: postShareImage(post),
    imageAlt: post.featured_image_alt,
    noindex: !!post.noindex,
    nofollow: !!post.nofollow,
    twitterCreator: author?.twitter || undefined,
    type: "article",
    canonicalOverride: post.canonical_url,
  });
  return {
    ...base,
    authors: author ? [{ name: author.name, url: `/author/${author.slug}` }] : undefined,
    category: post.category_name ?? undefined,
    openGraph: {
      ...base.openGraph,
      type: "article",
      title: post.og_title || post.meta_title || post.title,
      description: post.og_description || postDescription(post),
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: author ? [`${s.siteUrl}/author/${author.slug}`] : undefined,
      section: post.category_name ?? undefined,
      tags: tags.map((t) => t.name),
    },
    twitter: {
      ...base.twitter,
      title: post.og_title || post.meta_title || post.title,
      description: post.og_description || postDescription(post),
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    const r = await findRedirect(`/blog/${slug}`);
    if (r) (r.permanent ? permanentRedirect : redirect)(r.destination);
    notFound();
  }
  const s = await getSettings();
  const [tags, author, related, adjacent] = await Promise.all([
    getPostTags(post.id),
    post.author_id ? getAuthorById(post.author_id) : Promise.resolve(undefined),
    getRelatedPosts(post, 3),
    getAdjacentPosts(post),
  ]);
  const featuredFile = post.featured_image.startsWith("/media/") ? post.featured_image.replace("/media/", "") : "";
  const dims = await getMediaDims([...localImageFiles(post.content), ...(featuredFile ? [featuredFile] : [])]);
  const rendered = renderContent(post.content, s.siteUrl, dims);
  const html = rendered.html;
  const faqs = parseFaqs(post.faqs);
  const takeaways = post.key_takeaways.split("\n").map((l) => l.trim()).filter(Boolean);
  const toc = faqs.length ? [...rendered.toc, { id: "faq", text: "Frequently asked questions", level: 2 as const }] : rendered.toc;
  const url = `${s.siteUrl}/blog/${post.slug}`;
  const updated = post.updated_at && post.published_at && post.updated_at.slice(0, 10) > post.published_at.slice(0, 10);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    ...(post.category_slug ? [{ name: post.category_name ?? "", path: `/category/${post.category_slug}` }] : []),
    { name: post.title, path: `/blog/${post.slug}` },
  ];

  return (
    <>
      <ReadingProgress />
      <JsonLd
        data={[
          articleLd(s, post, author, tags, featuredFile ? dims.get(featuredFile) : undefined),
          breadcrumbLd(s, crumbs),
          ...(faqs.length ? [faqLd(s, `/blog/${post.slug}`, faqs)] : []),
        ]}
      />

      <article className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <Breadcrumbs items={crumbs} />

        <header className="mx-auto mt-10 max-w-3xl">
          {post.category_slug ? (
            <Link href={`/category/${post.category_slug}`} className="inline-flex items-center gap-2 font-semibold hover:text-brand">
              <span className="h-3.5 w-1.5 rounded-full" style={{ background: post.category_color ?? undefined }} aria-hidden="true" />
              {post.category_name}
            </Link>
          ) : null}
          <h1 className="mt-4 text-[clamp(2rem,1.3rem+2.8vw,3.4rem)] font-extrabold leading-[1.06] tracking-[-0.025em] text-balance">
            {post.title}
          </h1>
          {post.excerpt ? <p className="mt-5 font-serif text-xl leading-relaxed text-ink-2">{post.excerpt}</p> : null}

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-y border-line py-5">
            {author ? (
              <Link href={`/author/${author.slug}`} rel="author" className="flex items-center gap-3 group">
                {author.avatar ? <Image src={author.avatar} alt="" width={44} height={44} className="rounded-full" /> : null}
                <span>
                  <span className="block font-semibold group-hover:underline underline-offset-4">{author.name}</span>
                  {author.job_title ? <span className="block text-sm text-ink-3">{author.job_title}</span> : null}
                </span>
              </Link>
            ) : null}
            <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-3 sm:ml-auto">
              <div>
                <dt className="sr-only">Published</dt>
                <dd>
                  <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                </dd>
              </div>
              {updated ? (
                <div className="flex gap-1">
                  <dt>Updated</dt>
                  <dd>
                    <time dateTime={post.updated_at}>{formatDate(post.updated_at)}</time>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="sr-only">Reading time</dt>
                <dd>{post.reading_time} min read</dd>
              </div>
            </dl>
          </div>
        </header>

        {post.featured_image ? (
          <figure className="mx-auto mt-10 max-w-5xl">
            <CoverImage src={post.featured_image} alt={post.featured_image_alt || post.title} sizes="(min-width: 1024px) 1024px, 100vw" priority className="rounded-2xl" />
          </figure>
        ) : null}

        <div className="mt-12 grid gap-10 lg:grid-cols-[64px_minmax(0,1fr)_260px] xl:grid-cols-[120px_minmax(0,1fr)_280px]">
          <aside aria-label="Share this article" className="order-3 lg:order-1">
            <div className="lg:sticky lg:top-28 flex flex-col gap-3">
              <p className="text-sm font-semibold lg:sr-only">Share this article</p>
              <ShareButtons url={url} title={post.title} />
            </div>
          </aside>

          <div className="order-2 min-w-0">
            {toc.length > 1 ? (
              <details className="mb-8 rounded-xl border border-line px-5 py-4 lg:hidden">
                <summary className="cursor-pointer font-semibold">In this article</summary>
                <ol className="mt-3 space-y-2 text-ink-2">
                  {toc.map((t) => (
                    <li key={t.id} className={t.level === 3 ? "pl-4" : ""}>
                      <a href={`#${t.id}`} className="hover:text-ink hover:underline">{t.text}</a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}

            <div id="article-body" className="mx-auto max-w-[44rem]">
              {takeaways.length ? (
                <section aria-labelledby="takeaways-title" className="mb-10 rounded-2xl border-l-4 border-sun bg-sun-soft px-6 py-5">
                  <h2 id="takeaways-title" className="text-lg font-bold">Key takeaways</h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 font-serif text-[1.0625rem] leading-relaxed marker:text-ink">
                    {takeaways.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />

              {faqs.length ? (
                <section aria-labelledby="faq" className="mt-14">
                  <h2 id="faq" className="text-[1.75rem] font-bold tracking-[-0.015em]">Frequently asked questions</h2>
                  <div className="mt-5 divide-y divide-line border-y border-line">
                    {faqs.map((f, i) => (
                      <details key={i} className="faq-item group py-1" open={i === 0}>
                        <summary className="flex items-center justify-between gap-4 py-4">
                          <h3 className="text-lg font-semibold leading-snug">{f.q}</h3>
                          <svg className="faq-chevron shrink-0 text-ink-3 transition-transform" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </summary>
                        <div className="space-y-3 pb-5 font-serif text-[1.0625rem] leading-relaxed text-ink-2">
                          {f.a.split(/\n+/).filter(Boolean).map((para, j) => (
                            <p key={j}>{para}</p>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <footer className="mx-auto mt-12 max-w-[44rem]">
              {tags.length ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-sm font-semibold">Topics</span>
                  {tags.map((t) => (
                    <Link key={t.id} href={`/tag/${t.slug}`} rel="tag" className="rounded-full bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-2 hover:bg-brand-soft hover:text-brand-ink">
                      {t.name}
                    </Link>
                  ))}
                </div>
              ) : null}

              {author ? (
                <section aria-label="About the author" className="mt-10 flex gap-5 rounded-2xl bg-surface p-6">
                  {author.avatar ? <Image src={author.avatar} alt={author.name} width={72} height={72} className="h-[72px] w-[72px] shrink-0 rounded-full" /> : null}
                  <div>
                    <p className="text-sm text-ink-3">Written by</p>
                    <p className="text-lg font-bold">
                      <Link href={`/author/${author.slug}`} rel="author" className="hover:underline underline-offset-4">{author.name}</Link>
                    </p>
                    {author.job_title ? <p className="text-sm text-ink-2">{author.job_title}</p> : null}
                    {author.bio ? <p className="mt-3 font-serif leading-relaxed text-ink-2">{author.bio}</p> : null}
                  </div>
                </section>
              ) : null}

              {adjacent.prev || adjacent.next ? (
                <nav aria-label="More articles" className="mt-10 grid gap-4 sm:grid-cols-2">
                  {adjacent.prev ? (
                    <Link href={`/blog/${adjacent.prev.slug}`} className="rounded-xl border border-line p-5 hover:border-ink">
                      <span className="text-sm text-ink-3">Previous article</span>
                      <span className="mt-1 block font-semibold leading-snug">{adjacent.prev.title}</span>
                    </Link>
                  ) : <span />}
                  {adjacent.next ? (
                    <Link href={`/blog/${adjacent.next.slug}`} className="rounded-xl border border-line p-5 text-right hover:border-ink">
                      <span className="text-sm text-ink-3">Next article</span>
                      <span className="mt-1 block font-semibold leading-snug">{adjacent.next.title}</span>
                    </Link>
                  ) : null}
                </nav>
              ) : null}
            </footer>
          </div>

          <aside aria-label="Table of contents" className="order-1 hidden lg:order-3 lg:block">
            <div className="sticky top-28">
              <TableOfContents items={toc} />
            </div>
          </aside>
        </div>
      </article>

      {related.length ? (
        <section aria-labelledby="related-title" className="border-t border-line bg-surface/60">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <h2 id="related-title" className="mb-10 text-3xl font-bold tracking-[-0.02em]">Keep reading</h2>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
