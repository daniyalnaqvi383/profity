import { notFound } from "next/navigation";
import { loadListing } from "@/lib/listing";
import { breadcrumbLd, collectionLd } from "@/lib/seo";
import type { Category } from "@/lib/types";
import ListingHeader from "./ListingHeader";
import { PostGrid } from "./PostCards";
import Pagination from "./Pagination";
import JsonLd from "../JsonLd";

export async function BlogListing({ page }: { page?: string }) {
  const data = await loadListing({}, page);
  if (!data) notFound();
  const { posts, settings: s, totalPages } = data;
  const path = data.page > 1 ? `/blog/page/${data.page}` : "/blog";
  const crumbs = [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <JsonLd data={[collectionLd(s, "All articles", s.siteDescription, path, posts), breadcrumbLd(s, crumbs)]} />
      <ListingHeader
        crumbs={crumbs}
        title={data.page > 1 ? `All articles, page ${data.page}` : "All articles"}
        description={s.siteDescription}
      />
      <div className="pt-12">
        <PostGrid posts={posts} headingLevel={2} />
      </div>
      <Pagination basePath="/blog" page={data.page} totalPages={totalPages} />
    </div>
  );
}

export async function CategoryListing({ category, page }: { category: Category; page?: string }) {
  const data = await loadListing({ categoryId: category.id }, page);
  if (!data) notFound();
  const { posts, settings: s, totalPages } = data;
  const base = `/category/${category.slug}`;
  const path = data.page > 1 ? `${base}/page/${data.page}` : base;
  const crumbs = [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: category.name, path: base }];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <JsonLd data={[collectionLd(s, category.name, category.description, path, posts), breadcrumbLd(s, crumbs)]} />
      <ListingHeader
        crumbs={crumbs}
        title={data.page > 1 ? `${category.name}, page ${data.page}` : category.name}
        description={category.description}
        color={category.color}
      >
        <p className="mt-4 text-sm text-ink-3">{data.total} {data.total === 1 ? "article" : "articles"}</p>
      </ListingHeader>
      <div className="pt-12">
        {posts.length ? <PostGrid posts={posts} headingLevel={2} /> : <p className="text-lg text-ink-2">No articles in this category yet.</p>}
      </div>
      <Pagination basePath={base} page={data.page} totalPages={totalPages} />
    </div>
  );
}
