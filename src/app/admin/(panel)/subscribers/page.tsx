import { requireAdmin } from "@/lib/auth";
import { adminSubscribers } from "@/lib/admin-data";
import { deleteSubscriber } from "@/app/admin/actions";
import { formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ui";

export const metadata = { title: "Subscribers" };

export default async function Subscribers() {
  await requireAdmin();
  const rows = await adminSubscribers();
  return (
    <>
      <PageHeader
        title="Subscribers"
        description={`${rows.length} people signed up through the newsletter form. Export them to your email tool (Mailchimp, Brevo, ConvertKit…).`}
        actions={<a href="/api/admin/subscribers" download className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-ink">Export CSV</a>}
      />
      <div className="px-6 py-6 lg:px-10">
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-surface/60 text-left text-xs font-semibold text-ink-2">
              <tr><th className="px-4 py-3">Email</th><th className="px-4 py-3">Subscribed</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">{r.email}</td>
                  <td className="px-4 py-3 text-ink-2">{formatDate(r.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteSubscriber}>
                      <input type="hidden" name="id" value={r.id} />
                      <ConfirmButton message={`Remove ${r.email}?`}>Remove</ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? <tr><td colSpan={3} className="px-4 py-10 text-center text-ink-2">No subscribers yet. The sign-up form appears at the bottom of every page.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
