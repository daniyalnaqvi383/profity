import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminTags } from "@/lib/admin-data";
import { deleteTag, saveTag } from "@/app/admin/actions";
import PageHeader from "@/components/admin/PageHeader";
import ActionForm from "@/components/admin/ActionForm";
import { ConfirmButton, hintCls, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Tags" };

export default async function Tags({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireAdmin();
  const { edit } = await searchParams;
  const tags = await adminTags();
  const t = tags.find((x) => x.id === Number(edit));
  return (
    <>
      <PageHeader title="Tags" description="Tags group posts by topic. Tag pages with fewer than two posts are automatically kept out of Google to avoid thin content." />
      <div className="grid gap-6 px-6 py-6 lg:px-10 xl:grid-cols-[1fr_420px]">
        <div className="overflow-hidden rounded-xl border border-line bg-white self-start">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-surface/60 text-left text-xs font-semibold text-ink-2">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">URL</th><th className="px-4 py-3 text-right">Posts</th><th className="px-4 py-3">Indexed</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tags.map((x) => (
                <tr key={x.id} className={x.id === t?.id ? "bg-brand-soft/50" : ""}>
                  <td className="px-4 py-3"><Link href={`/admin/tags?edit=${x.id}`} className="font-semibold hover:text-brand">{x.name}</Link></td>
                  <td className="px-4 py-3 text-ink-2">/tag/{x.slug}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{x.post_count}</td>
                  <td className="px-4 py-3">{(x.post_count ?? 0) >= 2 ? <span className="text-good font-semibold">Yes</span> : <span className="text-ink-3">No (thin)</span>}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteTag}>
                      <input type="hidden" name="id" value={x.id} />
                      <ConfirmButton message={`Delete the tag “${x.name}”?`}>Delete</ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
              {tags.length === 0 ? <tr><td colSpan={5} className="px-4 py-10 text-center text-ink-2">No tags yet. Add them while writing a post.</td></tr> : null}
            </tbody>
          </table>
        </div>
        <section className="rounded-xl border border-line bg-white p-5 self-start">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">{t ? `Edit ${t.name}` : "Add a tag"}</h2>
            {t ? <Link href="/admin/tags" className="text-sm font-semibold text-brand">Add new instead</Link> : null}
          </div>
          <ActionForm key={t?.id ?? "new"} action={saveTag} submitLabel={t ? "Save tag" : "Add tag"} resetTo="/admin/tags">
            {t ? <input type="hidden" name="id" value={t.id} /> : null}
            <div>
              <label className={labelCls} htmlFor="name">Name</label>
              <input id="name" name="name" required defaultValue={t?.name} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="slug">URL slug</label>
              <input id="slug" name="slug" defaultValue={t?.slug} placeholder="Generated from the name" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="description">Description</label>
              <textarea id="description" name="description" rows={3} defaultValue={t?.description} className={inputCls} />
              <p className={hintCls}>Shown at the top of the tag page.</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="meta_title">SEO title</label>
              <input id="meta_title" name="meta_title" defaultValue={t?.meta_title} maxLength={70} placeholder={t ? `${t.name} Articles` : "e.g. SEO Guides & Tips"} className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="meta_description">Meta description</label>
              <textarea id="meta_description" name="meta_description" rows={3} maxLength={170} defaultValue={t?.meta_description} className={inputCls} />
              <p className={hintCls}>120–160 characters. Falls back to the description above.</p>
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
