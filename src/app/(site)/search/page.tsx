import type { Metadata } from "next";
import { searchPosts } from "@/lib/data";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import { PostGrid } from "@/components/site/PostCards";

export const metadata: Metadata = {
  title: "Search",
  description: "Search all articles.",
  // Internal search results should never be indexed.
  robots: { index: false, follow: true },
  alternates: { canonical: "/search" },
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim().slice(0, 100);
  const results = term.length >= 2 ? await searchPosts(term) : [];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-10 pt-8">
        <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Search" }]} />
        <h1 className="mt-10 text-[clamp(2.25rem,1.5rem+2.6vw,3.4rem)] font-extrabold tracking-[-0.025em]">Search articles</h1>
        <form role="search" action="/search" className="mt-6 flex max-w-2xl gap-3">
          <label htmlFor="q" className="sr-only">Search articles</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={term}
            placeholder="Try “SEO”, “cold email” or “OKRs”"
            autoFocus
            className="h-14 flex-1 rounded-full border border-line bg-white px-6 text-lg focus:border-ink focus:outline-none"
          />
          <button className="h-14 rounded-full bg-ink px-7 font-semibold text-white hover:bg-brand">Search</button>
        </form>
      </div>
      <div className="pt-10">
        {term.length >= 2 ? (
          <>
            <p className="mb-8 text-ink-2" role="status">
              {results.length
                ? `${results.length} ${results.length === 1 ? "result" : "results"} for “${term}”`
                : `No articles match “${term}”. Check the spelling or try a broader word.`}
            </p>
            <PostGrid posts={results} headingLevel={2} />
          </>
        ) : (
          <p className="text-ink-2">Enter at least two characters to search.</p>
        )}
      </div>
    </div>
  );
}
