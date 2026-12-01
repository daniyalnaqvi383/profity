import type { Metadata } from "next";
import { countPublishedPosts, getCategories, getCategoryBySlug, getSettings, redirectOrNotFound } from "@/lib/data";
import { categoryTitle, pageMetadata } from "@/lib/seo";
import { CategoryListing } from "@/components/site/Listings";

export const revalidate = 600;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [s, c] = await Promise.all([getSettings(), getCategoryBySlug(slug)]);
  if (!c) return { title: "Category not found", robots: { index: false } };
  const count = await countPublishedPosts({ categoryId: c.id });
  return pageMetadata({
    settings: s,
    title: categoryTitle(c),
    description: c.meta_description || c.description,
    path: `/category/${c.slug}`,
    noindex: count === 0, // empty archives are thin content
  });
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return redirectOrNotFound(`/category/${slug}`);
  return <CategoryListing category={category} />;
}
