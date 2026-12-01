import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getCategoryBySlug, getSettings } from "@/lib/data";
import { listingStaticPages } from "@/lib/listing";
import { categoryTitle, pageMetadata } from "@/lib/seo";
import { CategoryListing } from "@/components/site/Listings";

export const revalidate = 600;

interface Props {
  params: Promise<{ slug: string; page: string }>;
}

export async function generateStaticParams() {
  const out: { slug: string; page: string }[] = [];
  for (const c of await getCategories()) {
    for (const page of await listingStaticPages({ categoryId: c.id })) out.push({ slug: c.slug, page });
  }
  return out;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  const [s, c] = await Promise.all([getSettings(), getCategoryBySlug(slug)]);
  if (!c) return { title: "Category not found", robots: { index: false } };
  return pageMetadata({
    settings: s,
    title: `${categoryTitle(c)} – Page ${page}`,
    description: `Page ${page}: ${c.meta_description || c.description}`,
    path: `/category/${c.slug}/page/${page}`,
  });
}

export default async function CategoryPaged({ params }: Props) {
  const { slug, page } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  return <CategoryListing category={category} page={page} />;
}
