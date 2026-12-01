import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { findRedirect, getAllPublishedPages, getPageBySlug, getSettings } from "@/lib/data";
import { renderContent } from "@/lib/content";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { stripHtml, truncate } from "@/lib/utils";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import JsonLd from "@/components/JsonLd";

export const revalidate = 600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getAllPublishedPages()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [s, p] = await Promise.all([getSettings(), getPageBySlug(slug)]);
  if (!p) return { title: "Page not found", robots: { index: false } };
  return pageMetadata({
    settings: s,
    title: p.meta_title || p.title,
    description: p.meta_description || truncate(stripHtml(p.content), 155),
    path: `/${p.slug}`,
    noindex: !!p.noindex,
  });
}

export default async function StaticPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) {
    const r = await findRedirect(`/${slug}`);
    if (r) (r.permanent ? permanentRedirect : redirect)(r.destination);
    notFound();
  }
  const s = await getSettings();
  const { html } = renderContent(page.content, s.siteUrl);
  const crumbs = [{ name: "Home", path: "/" }, { name: page.title, path: `/${page.slug}` }];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <JsonLd data={[{ "@type": "WebPage", name: page.title, url: `${s.siteUrl}/${page.slug}` }, breadcrumbLd(s, crumbs)]} />
      <div className="pt-8">
        <Breadcrumbs items={crumbs} />
      </div>
      <article className="mx-auto max-w-[44rem] pt-12">
        <h1 className="text-[clamp(2.25rem,1.5rem+2.6vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">{page.title}</h1>
        <div className="article-body mt-8" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </div>
  );
}
