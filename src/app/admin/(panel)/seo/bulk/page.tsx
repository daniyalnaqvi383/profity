import { requireAdmin } from "@/lib/auth";
import { adminListPosts } from "@/lib/admin-data";
import PageHeader from "@/components/admin/PageHeader";
import BulkSeoEditor from "@/components/admin/BulkSeoEditor";

export const metadata = { title: "Bulk SEO editor" };

export default async function BulkSeo() {
  await requireAdmin();
  const posts = await adminListPosts();
  return (
    <>
      <PageHeader title="Bulk SEO editor" description="Edit the SEO title, meta description and focus keyword of every post on one screen." />
      <BulkSeoEditor
        posts={posts.map((p) => ({
          id: p.id, title: p.title, slug: p.slug, status: p.status, seo_score: p.seo_score,
          meta_title: p.meta_title, meta_description: p.meta_description, focus_keyword: p.focus_keyword,
        }))}
      />
    </>
  );
}
