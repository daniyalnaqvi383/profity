import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { adminCategories } from "@/lib/admin-data";
import { deleteCategory, saveCategory } from "@/app/admin/actions";
import PageHeader from "@/components/admin/PageHeader";
import ActionForm from "@/components/admin/ActionForm";
import { ConfirmButton, hintCls, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Categories" };

export default async function Categories({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  await requireAdmin();
  const { edit } = await searchParams;
  const cats = await adminCategories();
  const c = cats.find((x) => x.id === Number(edit));
  return (
    <>
      <PageHeader title="Categories" description="Categories are the main sections of your blog. They appear in the navigation and get their own indexable archive pages." />
      <div className="grid gap-6 px-6 py-6 lg:px-10 xl:grid-cols-[1fr_420px]">
        <div className="overflow-hidden rounded-xl border border-line bg-white self-start">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-surface/60 text-left text-xs font-semibold text-ink-2">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">URL</th><th className="px-4 py-3">SEO title</th><th className="px-4 py-3 text-right">Posts</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {cats.map((x) => (
                <tr key={x.id} className={x.id === c?.id ? "bg-brand-soft/50" : ""}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/categories?edit=${x.id}`} className="inline-flex items-center gap-2 font-semibold hover:text-brand">
                      <span className="h-3 w-3 rounded-full" style={{ background: x.color }} />{x.name}
                    </Link>
                    {!x.show_in_nav ? <span className="ml-2 text-xs text-ink-3">hidden from menu</span> : null}
                  </td>
                  <td className="px-4 py-3 text-ink-2">/category/{x.slug}</td>
                  <td className="px-4 py-3 text-ink-2">{x.meta_title || <span className="text-ok">Not set</span>}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{x.post_count}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteCategory}>
                      <input type="hidden" name="id" value={x.id} />
                      <ConfirmButton message={`Delete “${x.name}”? Its posts will have no category.`}>Delete</ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="rounded-xl border border-line bg-white p-5 self-start">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">{c ? `Edit ${c.name}` : "Add a category"}</h2>
            {c ? <Link href="/admin/categories" className="text-sm font-semibold text-brand">Add new instead</Link> : null}
          </div>
          <ActionForm key={c?.id ?? "new"} action={saveCategory} submitLabel={c ? "Save category" : "Add category"} resetTo="/admin/categories">
            {c ? <input type="hidden" name="id" value={c.id} /> : null}
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <div>
                <label className={labelCls} htmlFor="name">Name</label>
                <input id="name" name="name" required defaultValue={c?.name} className={inputCls} />
              </div>
              <div>
                <label className={labelCls} htmlFor="color">Colour</label>
                <input id="color" name="color" type="color" defaultValue={c?.color ?? "#0b57d0"} className="h-[42px] w-14 cursor-pointer rounded-lg border border-line p-1" />
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="slug">URL slug</label>
              <input id="slug" name="slug" defaultValue={c?.slug} placeholder="Generated from the name" className={inputCls} />
              <p className={hintCls}>Changing it creates a 301 redirect from the old URL.</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="description">Description</label>
              <textarea id="description" name="description" rows={2} defaultValue={c?.description} className={inputCls} />
              <p className={hintCls}>Shown at the top of the category page. Unique intro text helps the page rank.</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="meta_title">SEO title</label>
              <input id="meta_title" name="meta_title" defaultValue={c?.meta_title} maxLength={70} placeholder="e.g. Marketing Guides & Strategies" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="meta_description">Meta description</label>
              <textarea id="meta_description" name="meta_description" rows={3} maxLength={170} defaultValue={c?.meta_description} className={inputCls} />
              <p className={hintCls}>120–160 characters.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls} htmlFor="sort_order">Menu order</label>
                <input id="sort_order" name="sort_order" type="number" defaultValue={c?.sort_order ?? cats.length} className={inputCls} />
              </div>
              <label className="mt-7 flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" name="show_in_nav" defaultChecked={c ? !!c.show_in_nav : true} className="h-4 w-4 accent-[var(--color-brand)]" />
                Show in menu
              </label>
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
