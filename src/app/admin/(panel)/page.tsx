import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminListPosts, adminStats } from "@/lib/admin-data";
import { getSettings } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import { ScoreBadge } from "@/components/admin/ui";

export default async function Dashboard() {
  await requireAdmin();
  const [stats, posts, s] = await Promise.all([adminStats(), adminListPosts(), getSettings()]);
  const recent = posts.slice(0, 6);

  const issues = [
    { n: stats.missingMeta, text: "published posts have no meta description", href: "/admin/seo#meta" },
    { n: stats.missingKeyword, text: "published posts have no focus keyword", href: "/admin/seo#keyword" },
    { n: stats.missingImage, text: "published posts have no featured image", href: "/admin/seo#image" },
    { n: stats.thin, text: "published posts are under 300 words", href: "/admin/seo#thin" },
    { n: stats.duplicateKeywords, text: "focus keywords are used by more than one post", href: "/admin/seo#duplicate" },
  ].filter((i) => i.n > 0);

  const setup = [
    { done: !/localhost|127\.0\.0\.1/.test(s.siteUrl), text: "Set your live site URL", href: "/admin/settings#general" },
    { done: !!s.googleVerification, text: "Verify the site in Google Search Console", href: "/admin/settings#verification" },
    { done: !!s.bingVerification, text: "Verify the site in Bing Webmaster Tools", href: "/admin/settings#verification" },
    { done: !!s.googleAnalyticsId, text: "Connect Google Analytics", href: "/admin/settings#verification" },
    { done: !!(s.logoUrl || s.organizationLogo), text: "Upload your logo for Google's knowledge panel", href: "/admin/settings#brand" },
    { done: !!(s.twitterHandle || s.linkedinUrl || s.facebookUrl), text: "Add your social profiles", href: "/admin/settings#social" },
  ];
  const setupDone = setup.filter((x) => x.done).length;

  const cards = [
    { label: "Published posts", value: stats.published, href: "/admin/posts?status=published" },
    { label: "Drafts", value: stats.drafts, href: "/admin/posts?status=draft" },
    { label: "Scheduled", value: stats.scheduled, href: "/admin/posts?status=scheduled" },
    { label: "Subscribers", value: stats.subscribers, href: "/admin/subscribers" },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your content and SEO health at a glance."
        actions={<Link href="/admin/posts/new" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-ink">Write a new post</Link>}
      />
      <div className="space-y-8 px-6 py-8 lg:px-10">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => (
            <Link key={c.label} href={c.href} className="rounded-xl border border-line bg-white p-5 hover:border-ink-3">
              <p className="text-sm text-ink-2">{c.label}</p>
              <p className="mt-2 text-3xl font-bold tabular-nums">{c.value}</p>
            </Link>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section className="rounded-xl border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-bold">Recent posts</h2>
              <Link href="/admin/posts" className="text-sm font-semibold text-brand hover:underline">All posts</Link>
            </div>
            <ul className="divide-y divide-line">
              {recent.map((p) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <ScoreBadge score={p.seo_score} />
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/posts/${p.id}`} className="block truncate font-semibold hover:text-brand">{p.title}</Link>
                    <p className="text-xs text-ink-3">
                      {p.status === "draft" ? "Draft" : formatDate(p.published_at, { month: "short", day: "numeric", year: "numeric" })}
                      {p.category_name ? `, ${p.category_name}` : ""}
                    </p>
                  </div>
                </li>
              ))}
              {recent.length === 0 ? <li className="px-5 py-8 text-center text-ink-2">No posts yet. Write your first one.</li> : null}
            </ul>
          </section>

          <div className="space-y-6">
            <section className="rounded-xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">SEO health</h2>
                <span className="flex items-center gap-2 text-sm text-ink-2">Average score <ScoreBadge score={stats.avgScore} /></span>
              </div>
              {issues.length ? (
                <ul className="mt-4 space-y-2.5">
                  {issues.map((i) => (
                    <li key={i.text}>
                      <Link href={i.href} className="flex gap-3 text-sm hover:text-brand">
                        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-bad/10 px-1.5 text-xs font-bold text-bad">{i.n}</span>
                        <span className="pt-0.5">{i.text}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-good font-medium">No SEO problems found on published posts.</p>
              )}
            </section>

            <section className="rounded-xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Launch checklist</h2>
                <span className="text-sm text-ink-2">{setupDone} of {setup.length} done</span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {setup.map((x) => (
                  <li key={x.text}>
                    <Link href={x.href} className="flex items-center gap-3 text-sm hover:text-brand">
                      <span className={`grid h-5 w-5 place-items-center rounded-full ${x.done ? "bg-good text-white" : "border-2 border-line"}`} aria-hidden="true">
                        {x.done ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5"><path d="m5 12 5 5 9-10" /></svg> : null}
                      </span>
                      <span className={x.done ? "text-ink-3 line-through" : ""}>{x.text}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-lg bg-surface px-3.5 py-3 text-xs leading-relaxed text-ink-2">
                After going live, submit <strong>{s.siteUrl}/sitemap.xml</strong> in Google Search Console and Bing Webmaster Tools.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
