import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminPages } from "@/lib/admin-data";
import { formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";

export const metadata = { title: "Pages" };

export default async function PagesList() {
  await requireAdmin();
  const pages = await adminPages();
  return (
    <>
      <PageHeader
        title="Pages"
        description="Standalone pages such as About, Contact and Privacy Policy. They help visitors and search engines trust your site."
        actions={<Link href="/admin/pages/new" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-ink">New page</Link>}
      />
      <div className="px-6 py-6 lg:px-10">
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-surface/60 text-left text-xs font-semibold text-ink-2">
              <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">URL</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Updated</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pages.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3"><Link href={`/admin/pages/${p.id}`} className="font-semibold hover:text-brand">{p.title}</Link></td>
                  <td className="px-4 py-3 text-ink-2">/{p.slug}</td>
                  <td className="px-4 py-3">{p.status === "published" ? <span className="text-good font-semibold">Published</span> : "Draft"}</td>
                  <td className="px-4 py-3 text-ink-2">{formatDate(p.updated_at, { month: "short", day: "numeric", year: "numeric" })}</td>
                </tr>
              ))}
              {pages.length === 0 ? <tr><td colSpan={4} className="px-4 py-10 text-center text-ink-2">No pages yet. Create About, Contact and Privacy Policy pages first.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
