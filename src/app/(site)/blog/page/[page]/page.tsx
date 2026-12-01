import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { listingStaticPages } from "@/lib/listing";
import { pageMetadata } from "@/lib/seo";
import { BlogListing } from "@/components/site/Listings";

export const revalidate = 600;

interface Props {
  params: Promise<{ page: string }>;
}

export async function generateStaticParams() {
  return (await listingStaticPages({})).map((page) => ({ page }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  const s = await getSettings();
  return pageMetadata({
    settings: s,
    title: `All Articles – Page ${page}`,
    description: `Page ${page} of every article from ${s.siteName}. ${s.siteDescription}`,
    path: `/blog/page/${page}`,
  });
}

export default async function BlogPaged({ params }: Props) {
  const { page } = await params;
  return <BlogListing page={page} />;
}
