import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { BlogListing } from "@/components/site/Listings";

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return pageMetadata({
    settings: s,
    title: "All Articles",
    description: `Browse every article from ${s.siteName}. ${s.siteDescription}`,
    path: "/blog",
  });
}

export default function BlogIndex() {
  return <BlogListing />;
}
