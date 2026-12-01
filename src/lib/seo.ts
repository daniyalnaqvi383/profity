import type { Metadata } from "next";
import type { SiteSettings } from "./schema";
import type { Author, Category, Faq, Post, PostSummary, Tag } from "./types";
import { absoluteUrl, stripHtml, truncate } from "./utils";

interface PageMetaInput {
  settings: SiteSettings;
  title: string; // without site name; the layout template appends it
  description: string;
  path: string; // canonical path, e.g. /blog/my-post
  image?: string;
  imageAlt?: string;
  noindex?: boolean;
  nofollow?: boolean;
  twitterCreator?: string;
  type?: "website" | "article" | "profile";
  absoluteTitle?: boolean;
  canonicalOverride?: string;
}

export function pageMetadata(i: PageMetaInput): Metadata {
  const s = i.settings;
  const canonical = i.canonicalOverride?.trim() || i.path;
  const image = socialImage(i.image || s.defaultOgImage) || "/og/site";
  const desc = truncate(i.description || s.siteDescription, 160);
  const noindex = i.noindex || s.noindexSite === "1";
  return {
    title: i.absoluteTitle ? { absolute: i.title } : i.title,
    description: desc,
    alternates: { canonical },
    openGraph: {
      type: i.type ?? "website",
      siteName: s.siteName,
      locale: (s.language || "en-US").replace("-", "_"),
      url: i.path,
      title: i.title,
      description: desc,
      images: [isSizedCard(image) ? { url: image, width: 1200, height: 630, alt: i.imageAlt || i.title } : { url: image, alt: i.imageAlt || i.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: i.title,
      description: desc,
      images: [image],
      site: s.twitterHandle ? `@${s.twitterHandle.replace(/^@/, "")}` : undefined,
      creator: i.twitterCreator ? `@${i.twitterCreator.replace(/^@/, "")}` : s.twitterHandle ? `@${s.twitterHandle.replace(/^@/, "")}` : undefined,
    },
    ...(noindex || i.nofollow
      ? {
          robots: noindex
            ? { index: false, follow: !i.nofollow }
            : { index: true, follow: false, googleBot: { index: true, follow: false, "max-image-preview": "large" as const, "max-snippet": -1, "max-video-preview": -1 } },
        }
      : {}),
  };
}

/** Image used for a post's social cards: OG override → featured image → generated card. */
export function postShareImage(post: Pick<Post, "og_image" | "featured_image" | "slug">) {
  return socialImage(post.og_image || post.featured_image) || `/og/post/${post.slug}`;
}

/** Uploaded images are served to social networks as a 1200×630 JPEG crop. */
export function socialImage(src: string) {
  const m = src.match(/^\/media\/([^/]+)\.webp$/);
  return m ? `/media/social/${m[1]}.jpg` : src;
}

const isSizedCard = (src: string) => src.startsWith("/og/") || src.startsWith("/media/social/");

export function postDescription(post: Pick<Post, "meta_description" | "excerpt"> & { content?: string }) {
  return post.meta_description || post.excerpt || truncate(stripHtml(post.content ?? ""), 155);
}

// ---------------------------------------------------------------- JSON-LD
type Json = Record<string, unknown>;

export const SCHEMA_TYPES = ["BlogPosting", "Article", "NewsArticle", "TechArticle"] as const;

export function parseFaqs(raw: string | null | undefined): Faq[] {
  try {
    const v = JSON.parse(raw || "[]");
    return Array.isArray(v) ? v.filter((f) => f && typeof f.q === "string" && typeof f.a === "string" && f.q.trim() && f.a.trim()) : [];
  } catch {
    return [];
  }
}

export function organizationLd(s: SiteSettings): Json {
  const sameAs = [s.facebookUrl, s.linkedinUrl, s.instagramUrl, s.youtubeUrl, s.twitterHandle ? `https://x.com/${s.twitterHandle.replace(/^@/, "")}` : ""].filter(Boolean);
  const logo = s.organizationLogo || s.logoUrl;
  return {
    "@type": "Organization",
    "@id": `${s.siteUrl}/#organization`,
    name: s.organizationName || s.siteName,
    url: s.siteUrl,
    description: s.siteDescription,
    ...(logo ? { logo: { "@type": "ImageObject", "@id": `${s.siteUrl}/#logo`, url: absoluteUrl(s.siteUrl, logo) }, image: { "@id": `${s.siteUrl}/#logo` } } : {}),
    ...(s.contactEmail ? { email: s.contactEmail, contactPoint: { "@type": "ContactPoint", email: s.contactEmail, contactType: "customer support" } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteLd(s: SiteSettings): Json {
  return {
    "@type": "WebSite",
    "@id": `${s.siteUrl}/#website`,
    url: s.siteUrl,
    name: s.siteName,
    description: s.siteDescription,
    inLanguage: s.language || "en-US",
    publisher: { "@id": `${s.siteUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${s.siteUrl}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(s: SiteSettings, items: { name: string; path: string }[]): Json {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(s.siteUrl, items[items.length - 1]?.path ?? "/")}#breadcrumb`,
    itemListElement: items.map((it, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: it.name,
      item: absoluteUrl(s.siteUrl, it.path),
    })),
  };
}

export function personLd(s: SiteSettings, a: Pick<Author, "name" | "slug" | "job_title" | "bio" | "avatar" | "website" | "twitter" | "linkedin" | "expertise">): Json {
  const sameAs = [a.website, a.linkedin, a.twitter ? `https://x.com/${a.twitter.replace(/^@/, "")}` : ""].filter(Boolean);
  const knows = (a.expertise || "").split(",").map((x) => x.trim()).filter(Boolean);
  return {
    "@type": "Person",
    "@id": `${s.siteUrl}/author/${a.slug}#person`,
    name: a.name,
    url: `${s.siteUrl}/author/${a.slug}`,
    ...(a.job_title ? { jobTitle: a.job_title } : {}),
    ...(a.bio ? { description: a.bio } : {}),
    ...(a.avatar ? { image: absoluteUrl(s.siteUrl, a.avatar) } : {}),
    ...(knows.length ? { knowsAbout: knows } : {}),
    worksFor: { "@id": `${s.siteUrl}/#organization` },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function articleLd(s: SiteSettings, post: Post, author: Author | undefined, tags: Tag[], imageDims?: { width: number; height: number }): Json {
  const url = `${s.siteUrl}/blog/${post.slug}`;
  const share = absoluteUrl(s.siteUrl, postShareImage(post));
  const full = post.featured_image ? absoluteUrl(s.siteUrl, post.featured_image) : "";
  const type = (SCHEMA_TYPES as readonly string[]).includes(post.schema_type) ? post.schema_type : "BlogPosting";
  const takeaways = post.key_takeaways.split("\n").map((l) => l.trim()).filter(Boolean);
  const images: unknown[] = [];
  if (full && imageDims?.width) images.push({ "@type": "ImageObject", url: full, width: imageDims.width, height: imageDims.height, caption: post.featured_image_alt || post.title });
  images.push({ "@type": "ImageObject", url: share, width: 1200, height: 630 });
  return {
    "@type": type,
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: truncate(post.title, 110),
    description: postDescription(post),
    ...(takeaways.length ? { abstract: takeaways.join(" ") } : {}),
    image: images,
    thumbnailUrl: share,
    datePublished: post.published_at,
    dateModified: post.updated_at > (post.published_at ?? "") ? post.updated_at : post.published_at,
    wordCount: post.word_count,
    timeRequired: `PT${post.reading_time}M`,
    inLanguage: s.language || "en-US",
    isAccessibleForFree: true,
    ...(post.category_name ? { articleSection: post.category_name } : {}),
    ...(tags.length || post.focus_keyword ? { keywords: [post.focus_keyword, ...tags.map((t) => t.name)].filter(Boolean).join(", ") } : {}),
    ...(tags.length ? { about: tags.map((t) => ({ "@type": "Thing", name: t.name, url: `${s.siteUrl}/tag/${t.slug}` })) } : {}),
    author: author ? personLd(s, author) : { "@id": `${s.siteUrl}/#organization` },
    publisher: { "@id": `${s.siteUrl}/#organization` },
    isPartOf: { "@id": `${s.siteUrl}/#website` },
    breadcrumb: { "@id": `${url}#breadcrumb` },
  };
}

export function faqLd(s: SiteSettings, path: string, faqs: Faq[]): Json {
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(s.siteUrl, path)}#faq`,
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function collectionLd(s: SiteSettings, name: string, description: string, path: string, posts: PostSummary[]): Json {
  return {
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(s.siteUrl, path)}#collection`,
    name,
    description,
    url: absoluteUrl(s.siteUrl, path),
    inLanguage: s.language || "en-US",
    isPartOf: { "@id": `${s.siteUrl}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${s.siteUrl}/blog/${p.slug}`,
        name: p.title,
      })),
    },
  };
}

export function categoryTitle(c: Category) {
  return c.meta_title || `${c.name} Articles`;
}
