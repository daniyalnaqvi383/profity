import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminAuthors, adminCategories, adminGetPost, adminLinkTargets, adminSeoContext, adminTags, imageWidth } from "@/lib/admin-data";
import { parseFaqs } from "@/lib/seo";
import { getSettings } from "@/lib/data";
import { deletePostAndGo } from "@/app/admin/actions";
import PostEditor from "@/components/admin/PostEditor";
import { ConfirmButton } from "@/components/admin/ui";

export const metadata = { title: "Edit post" };

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const found = await adminGetPost(Number(id));
  if (!found) notFound();
  const { post, tags: postTags } = found;
  const [categories, authors, tags, ctx, targets, width, s] = await Promise.all([adminCategories(), adminAuthors(), adminTags(), adminSeoContext(post.id), adminLinkTargets(), imageWidth(post.featured_image), getSettings()]);
  return (
    <>
      <PostEditor
        key={post.id}
        initial={{
          id: post.id, title: post.title, slug: post.slug, excerpt: post.excerpt, content: post.content,
          featured_image: post.featured_image, featured_image_alt: post.featured_image_alt, category_id: post.category_id,
          author_id: post.author_id, status: post.status, is_featured: !!post.is_featured, published_at: post.published_at,
          meta_title: post.meta_title, meta_description: post.meta_description, focus_keyword: post.focus_keyword,
          canonical_url: post.canonical_url, noindex: !!post.noindex, og_title: post.og_title, og_description: post.og_description,
          og_image: post.og_image, tags: postTags,
          faqs: parseFaqs(post.faqs), key_takeaways: post.key_takeaways, schema_type: post.schema_type || "BlogPosting",
          secondary_keywords: post.secondary_keywords, nofollow: !!post.nofollow,
        }}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        authors={authors.map((a) => ({ id: a.id, name: a.name }))}
        allTags={tags.map((t) => t.name)}
        seoContext={ctx}
        linkTargets={targets}
        featuredWidth={width}
        site={{ name: s.siteName, url: s.siteUrl, separator: s.titleSeparator }}
        isPublishedLive={post.status === "published"}
      />
      <form action={deletePostAndGo} className="px-6 pb-10 lg:px-10">
        <input type="hidden" name="id" value={post.id} />
        <ConfirmButton message={`Delete “${post.title}”? This cannot be undone.`}>Delete this post</ConfirmButton>
      </form>
    </>
  );
}
