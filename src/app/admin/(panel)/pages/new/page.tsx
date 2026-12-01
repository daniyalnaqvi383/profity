import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import PageEditor from "@/components/admin/PageEditor";

export const metadata = { title: "New page" };

export default async function NewPage() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <PageEditor
      initial={{ title: "", slug: "", content: "", meta_title: "", meta_description: "", noindex: false, show_in_footer: true, status: "draft" }}
      site={{ name: s.siteName, url: s.siteUrl, separator: s.titleSeparator }}
    />
  );
}
