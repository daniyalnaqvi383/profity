import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminGetPage } from "@/lib/admin-data";
import { getSettings } from "@/lib/data";
import { deletePageAndGo } from "@/app/admin/actions";
import PageEditor from "@/components/admin/PageEditor";
import { ConfirmButton } from "@/components/admin/ui";

export const metadata = { title: "Edit page" };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = await adminGetPage(Number(id));
  if (!p) notFound();
  const s = await getSettings();
  return (
    <>
      <PageEditor
        key={p.id}
        initial={{ id: p.id, title: p.title, slug: p.slug, content: p.content, meta_title: p.meta_title, meta_description: p.meta_description, noindex: !!p.noindex, show_in_footer: !!p.show_in_footer, status: p.status }}
        site={{ name: s.siteName, url: s.siteUrl, separator: s.titleSeparator }}
      />
      <form action={deletePageAndGo} className="mx-auto max-w-5xl px-6 pb-10 lg:px-10">
        <input type="hidden" name="id" value={p.id} />
        <ConfirmButton message={`Delete “${p.title}”? This cannot be undone.`}>Delete this page</ConfirmButton>
      </form>
    </>
  );
}
