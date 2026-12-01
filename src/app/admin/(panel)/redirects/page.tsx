import { requireAdmin } from "@/lib/auth";
import { adminRedirects } from "@/lib/admin-data";
import { deleteRedirect, saveRedirect } from "@/app/admin/actions";
import PageHeader from "@/components/admin/PageHeader";
import ActionForm from "@/components/admin/ActionForm";
import { ConfirmButton, hintCls, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Redirects" };

export default async function Redirects() {
  await requireAdmin();
  const rows = await adminRedirects();
  return (
    <>
      <PageHeader title="Redirects" description="Send old URLs to new ones so visitors and search engines never hit a dead page. Redirects are added automatically when you change a slug." />
      <div className="grid gap-6 px-6 py-6 lg:px-10 xl:grid-cols-[1fr_400px]">
        <div className="overflow-x-auto rounded-xl border border-line bg-white self-start">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="border-b border-line bg-surface/60 text-left text-xs font-semibold text-ink-2">
              <tr><th className="px-4 py-3">From</th><th className="px-4 py-3">To</th><th className="px-4 py-3">Type</th><th className="px-4 py-3 text-right">Hits</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium break-all">{r.source}</td>
                  <td className="px-4 py-3 text-ink-2 break-all">{r.destination}</td>
                  <td className="px-4 py-3">{r.status_code === 302 ? "302 temporary" : "301 permanent"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.hits}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteRedirect}>
                      <input type="hidden" name="id" value={r.id} />
                      <ConfirmButton message={`Delete the redirect from ${r.source}?`}>Delete</ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? <tr><td colSpan={5} className="px-4 py-10 text-center text-ink-2">No redirects yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
        <section className="rounded-xl border border-line bg-white p-5 self-start">
          <h2 className="mb-4 font-bold">Add a redirect</h2>
          <ActionForm action={saveRedirect} submitLabel="Add redirect">
            <div>
              <label className={labelCls} htmlFor="source">Old path</label>
              <input id="source" name="source" required placeholder="/blog/old-post-name" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="destination">New URL</label>
              <input id="destination" name="destination" required placeholder="/blog/new-post-name" className={inputCls} />
              <p className={hintCls}>A path on this site or a full https:// address.</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="status_code">Type</label>
              <select id="status_code" name="status_code" className={inputCls} defaultValue="301">
                <option value="301">301 permanent (passes rankings, use this almost always)</option>
                <option value="302">302 temporary</option>
              </select>
            </div>
          </ActionForm>
          <p className="mt-4 text-xs text-ink-3">Redirects work for old post, page, category, tag and author URLs and any single-segment path such as /old-page.</p>
        </section>
      </div>
    </>
  );
}
