import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminCategories, adminListPosts } from "@/lib/admin-data";
import { formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import { ScoreBadge, inputCls } from "@/components/admin/ui";

export const metadata = { title: "Posts" };

export default async function PostsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; category?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [posts, categories] = await Promise.all([
    adminListPosts({ status: sp.status, q: sp.q, categoryId: Number(sp.category) || undefined }),
    adminCategories(),
  ]);
  const now = new Date().toISOString();
  const tabs = [
    { key: "", label: "All" },
    { key: "published", label: "Published" },
    { key: "scheduled", label: "Scheduled" },
    { key: "draft", label: "Drafts" },
  ];

  return (
    <>
      <PageHeader
        title="Posts"
        description="Write, edit and optimise your articles."
        actions={<Link href="/admin/posts/new" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-ink">New post</Link>}
      />
      <div className="px-6 py-6 lg:px-10">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <nav className="flex gap-1 rounded-lg bg-white p-1 border border-line w-fit" aria-label="Filter by status">
            {tabs.map((t) => (
              <Link
                key={t.key}
                href={t.key ? `/admin/posts?status=${t.key}` : "/admin/posts"}
                aria-current={(sp.status ?? "") === t.key ? "page" : undefined}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${(sp.status ?? "") === t.key ? "bg-ink text-white" : "text-ink-2 hover:bg-surface"}`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          <form className="flex gap-2">
            {sp.status ? <input type="hidden" name="status" value={sp.status} /> : null}
            <select name="category" defaultValue={sp.category ?? ""} className={`${inputCls} w-44`} aria-label="Category">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input name="q" defaultValue={sp.q} placeholder="Search title or keyword" className={`${inputCls} w-60`} aria-label="Search posts" />
            <button className="rounded-lg bg-ink px-4 text-sm font-semibold text-white">Filter</button>
          </form>
        </div>

        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-line bg-surface/60 text-left text-xs font-semibold text-ink-2">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Focus keyword</th>
                <th className="px-4 py-3 text-right">Words</th>
                <th className="px-4 py-3 text-center">SEO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {posts.map((p) => {
                const scheduled = p.status === "published" && p.published_at && p.published_at > now;
                return (
                  <tr key={p.id} className="hover:bg-surface/50">
                    <td className="max-w-md px-4 py-3">
                      <Link href={`/admin/posts/${p.id}`} className="font-semibold hover:text-brand">{p.title}</Link>
                      <div className="mt-0.5 flex gap-3 text-xs text-ink-3">
                        <span>/blog/{p.slug}</span>
                        {p.is_featured ? <span className="font-semibold text-ok">Featured</span> : null}
                        {p.noindex ? <span className="font-semibold text-bad">noindex</span> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {p.status === "draft" ? (
                        <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink-2">Draft</span>
                      ) : scheduled ? (
                        <span className="rounded-full bg-sun-soft px-2.5 py-1 text-xs font-semibold text-ok">Scheduled {formatDate(p.published_at, { month: "short", day: "numeric" })}</span>
                      ) : (
                        <span className="rounded-full bg-good/10 px-2.5 py-1 text-xs font-semibold text-good">Published {formatDate(p.published_at, { month: "short", day: "numeric" })}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {p.category_name ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.category_color ?? undefined }} />
                          {p.category_name}
                        </span>
                      ) : <span className="text-ink-3">None</span>}
                    </td>
                    <td className="px-4 py-3">{p.focus_keyword || <span className="text-bad">Not set</span>}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{p.word_count.toLocaleString()}</td>
                    <td className="px-4 py-3 text-center"><ScoreBadge score={p.seo_score} /></td>
                  </tr>
                );
              })}
              {posts.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-ink-2">No posts match these filters.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
