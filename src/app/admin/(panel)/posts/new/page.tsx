import { requireAdmin } from "@/lib/auth";
import { adminAuthors, adminCategories, adminLinkTargets, adminSeoContext, adminTags } from "@/lib/admin-data";
import { getSettings } from "@/lib/data";
import PostEditor from "@/components/admin/PostEditor";

export const metadata = { title: "New post" };

export default async function NewPost() {
  await requireAdmin();
  const [categories, authors, tags, ctx, targets, s] = await Promise.all([adminCategories(), adminAuthors(), adminTags(), adminSeoContext(), adminLinkTargets(), getSettings()]);
  return (
    <PostEditor
      initial={{
        title: "", slug: "", excerpt: "", content: "", featured_image: "", featured_image_alt: "",
        category_id: categories[0]?.id ?? null, author_id: authors[0]?.id ?? null, status: "draft", is_featured: false,
        published_at: null, meta_title: "", meta_description: "", focus_keyword: "", canonical_url: "", noindex: false,
        og_title: "", og_description: "", og_image: "", tags: [],
        faqs: [], key_takeaways: "", schema_type: "BlogPosting", secondary_keywords: "", nofollow: false,
      }}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      authors={authors.map((a) => ({ id: a.id, name: a.name }))}
      allTags={tags.map((t) => t.name)}
      seoContext={ctx}
      linkTargets={targets}
      featuredWidth={0}
      site={{ name: s.siteName, url: s.siteUrl, separator: s.titleSeparator }}
      isPublishedLive={false}
    />
  );
}
