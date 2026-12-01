import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminLinkAudit, adminListPosts } from "@/lib/admin-data";
import { rescoreAction, submitAllToIndexNow } from "@/app/admin/actions";
import ActionForm from "@/components/admin/ActionForm";
import { getSettings } from "@/lib/data";
import PageHeader from "@/components/admin/PageHeader";
import { ScoreBadge, SubmitButton, btnSecondary } from "@/components/admin/ui";
import type { Post } from "@/lib/types";

export const metadata = { title: "SEO audit" };

export default async function SeoAudit() {
  await requireAdmin();
  const [all, s, links] = await Promise.all([adminListPosts({ status: "published" }), getSettings(), adminLinkAudit()]);
  const byId = new Map(all.map((p) => [p.id, p]));
  const pick = (ids: number[]) => ids.map((id) => byId.get(id)).filter((p): p is Post => !!p);
  const count = (key: (p: Post) => string) => {
    const m = new Map<string, number>();
    all.forEach((p) => { const k = key(p).toLowerCase().trim(); if (k) m.set(k, (m.get(k) ?? 0) + 1); });
    return (p: Post) => (m.get(key(p).toLowerCase().trim()) ?? 0) > 1;
  };
  const dupTitle = count((p) => p.meta_title || p.title);
  const dupDesc = count((p) => p.meta_description);
  const kwCount = new Map<string, number>();
  all.forEach((p) => p.focus_keyword && kwCount.set(p.focus_keyword.toLowerCase(), (kwCount.get(p.focus_keyword.toLowerCase()) ?? 0) + 1));

  const groups: { id: string; title: string; why: string; posts: Post[] }[] = [
    { id: "low", title: "Low SEO score (under 50)", why: "Open each post and work through the red items in the SEO analysis.", posts: all.filter((p) => p.seo_score < 50) },
    { id: "meta", title: "Missing meta description", why: "Without one Google writes its own snippet, which usually gets fewer clicks.", posts: all.filter((p) => !p.meta_description) },
    { id: "keyword", title: "No focus keyword", why: "Every article should target one search query.", posts: all.filter((p) => !p.focus_keyword) },
    { id: "duplicate", title: "Duplicate focus keyword", why: "Two pages chasing the same query compete with each other (keyword cannibalisation).", posts: all.filter((p) => p.focus_keyword && (kwCount.get(p.focus_keyword.toLowerCase()) ?? 0) > 1) },
    { id: "dup-title", title: "Duplicate SEO title", why: "Google may show only one of two pages with the same title. Make each one specific.", posts: all.filter(dupTitle) },
    { id: "dup-desc", title: "Duplicate meta description", why: "Identical snippets make results look the same. Write one for each post.", posts: all.filter((p) => p.meta_description && dupDesc(p)) },
    { id: "orphan", title: "Orphan posts (no internal links pointing to them)", why: "Pages nothing links to are hard for Google to find and rank. Link to each from a related article.", posts: pick(links.orphans.map((o) => o.id)) },
    { id: "no-internal", title: "Posts that link to no other page on your site", why: "Add 2–3 links to related articles. Internal links pass authority and keep readers on the site.", posts: pick(links.noInternal.map((o) => o.id)) },
    { id: "image", title: "No featured image", why: "Images are required for Google Discover and make social shares far more clickable.", posts: all.filter((p) => !p.featured_image) },
    { id: "thin", title: "Thin content (under 300 words)", why: "Short pages rarely satisfy a search. Expand them or merge them into a stronger article.", posts: all.filter((p) => p.word_count < 300) },
    { id: "noindex", title: "Hidden from search (noindex)", why: "Check these are intentionally excluded from Google.", posts: all.filter((p) => p.noindex) },
  ];

  const tech = [
    { label: "XML sitemap", href: "/sitemap.xml", note: "Lists every indexable post, category, author and page with last-modified dates and images." },
    { label: "robots.txt", href: "/robots.txt", note: "Blocks admin and search pages and points crawlers to the sitemap." },
    { label: "RSS feed", href: "/feed.xml", note: "Lets readers and aggregators follow new posts." },
    { label: "ads.txt", href: "/ads.txt", note: "For AdSense and other ad networks. Add its content in Settings (shows 404 until you do)." },
    { label: "llms.txt", href: "/llms.txt", note: "A plain index of your articles for AI assistants and answer engines." },
  ];

  return (
    <>
      <PageHeader title="SEO audit" description={`${all.length} published posts checked. Average score ${Math.round(all.reduce((a, p) => a + p.seo_score, 0) / Math.max(1, all.length))}.`} />
      <div className="grid gap-6 px-6 py-8 lg:px-10 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          {links.broken.length ? (
            <section id="broken" className="rounded-xl border border-bad/40 bg-white">
              <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
                <div>
                  <h2 className="font-bold">Broken internal links</h2>
                  <p className="mt-0.5 text-sm text-ink-2">These links point to pages that do not exist. Fix the link or add a redirect.</p>
                </div>
                <span className="grid h-7 min-w-7 place-items-center rounded-full bg-bad/10 px-2 text-sm font-bold text-bad">{links.broken.length}</span>
              </div>
              <ul className="divide-y divide-line">
                {links.broken.map((b, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-x-3 px-5 py-3 text-sm">
                    <Link href={`/admin/posts/${b.id}`} className="font-medium hover:text-brand">{b.title}</Link>
                    <code className="rounded bg-surface px-1.5 py-0.5 text-xs text-bad">{b.href}</code>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {groups.map((g) => (
            <section key={g.id} id={g.id} className="rounded-xl border border-line bg-white">
              <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
                <div>
                  <h2 className="font-bold">{g.title}</h2>
                  <p className="mt-0.5 text-sm text-ink-2">{g.why}</p>
                </div>
                <span className={`grid h-7 min-w-7 place-items-center rounded-full px-2 text-sm font-bold ${g.posts.length ? "bg-bad/10 text-bad" : "bg-good/10 text-good"}`}>{g.posts.length}</span>
              </div>
              {g.posts.length ? (
                <ul className="divide-y divide-line">
                  {g.posts.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                      <ScoreBadge score={p.seo_score} />
                      <Link href={`/admin/posts/${p.id}`} className="flex-1 truncate font-medium hover:text-brand">{p.title}</Link>
                      {g.id === "duplicate" ? <span className="text-xs text-ink-3">{p.focus_keyword}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-3 text-sm text-good">All clear.</p>
              )}
            </section>
          ))}
        </div>
        <div className="space-y-5">
          <section className="rounded-xl border border-line bg-white p-5">
            <h2 className="font-bold">Instant indexing</h2>
            <p className="mt-1 text-sm text-ink-2">
              Every time you publish or update a post, Bing and Yandex are told immediately through IndexNow. Google does not support IndexNow; it reads your sitemap, so submit that once in Search Console.
            </p>
            <div className="mt-4">
              <ActionForm action={submitAllToIndexNow} submitLabel="Submit all URLs to Bing and Yandex" className="space-y-3">
                <span />
              </ActionForm>
            </div>
          </section>
          <section className="rounded-xl border border-line bg-white p-5">
            <h2 className="font-bold">Scores</h2>
            <p className="mt-1 text-sm text-ink-2">Recalculate the stored SEO score of every post, for example after editing many posts or changing your site URL.</p>
            <form action={rescoreAction} className="mt-4">
              <SubmitButton className={btnSecondary} pendingText="Recalculating…">Recalculate all scores</SubmitButton>
            </form>
          </section>
          <section className="rounded-xl border border-line bg-white p-5">
            <h2 className="font-bold">Technical SEO files</h2>
            <p className="mt-1 text-sm text-ink-2">Generated automatically and updated whenever you publish.</p>
            <ul className="mt-4 space-y-4">
              {tech.map((t) => (
                <li key={t.href}>
                  <a href={t.href} target="_blank" className="font-semibold text-brand hover:underline">{t.label}</a>
                  <p className="text-sm text-ink-2">{t.note}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-line bg-white p-5 text-sm text-ink-2">
            <h2 className="font-bold text-ink">Built in on every page</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>Unique title, meta description and canonical URL</li>
              <li>Open Graph and Twitter cards with an auto-generated image fallback</li>
              <li>JSON-LD: Article types, FAQPage, Person, Organization, WebSite search box, BreadcrumbList, CollectionPage, ProfilePage</li>
              <li>1200 × 630 JPEG share images generated from every featured image</li>
              <li>Responsive image sizes with width and height set (no layout shift)</li>
              <li>Automatic 301 redirects when you change a URL</li>
              <li>Thin tag archives and search results kept out of the index</li>
              <li>Optimised WebP images, lazy loading and self-hosted fonts for Core Web Vitals</li>
            </ul>
            <p className="mt-4">Test any post with <a className="text-brand hover:underline" href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(s.siteUrl)}`} target="_blank" rel="noopener">Google&rsquo;s Rich Results Test</a> and <a className="text-brand hover:underline" href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(s.siteUrl)}`} target="_blank" rel="noopener">PageSpeed Insights</a>.</p>
          </section>
        </div>
      </div>
    </>
  );
}
