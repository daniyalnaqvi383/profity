export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  color: string;
  meta_title: string;
  meta_description: string;
  sort_order: number;
  show_in_nav: number;
  post_count?: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  description: string;
  meta_title: string;
  meta_description: string;
  post_count?: number;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Author {
  id: number;
  name: string;
  slug: string;
  job_title: string;
  bio: string;
  avatar: string;
  website: string;
  twitter: string;
  linkedin: string;
  expertise: string; // comma separated topics
  post_count?: number;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string;
  featured_image_alt: string;
  category_id: number | null;
  author_id: number | null;
  status: "draft" | "published";
  is_featured: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  meta_title: string;
  meta_description: string;
  focus_keyword: string;
  canonical_url: string;
  noindex: number;
  og_title: string;
  og_description: string;
  og_image: string;
  word_count: number;
  reading_time: number;
  seo_score: number;
  faqs: string; // JSON: {q, a}[]
  key_takeaways: string; // one per line
  schema_type: string;
  secondary_keywords: string; // comma separated
  nofollow: number;
  // joined
  category_name?: string | null;
  category_slug?: string | null;
  category_color?: string | null;
  author_name?: string | null;
  author_slug?: string | null;
  author_avatar?: string | null;
  author_job_title?: string | null;
}

export type PostSummary = Omit<Post, "content">;

export interface Page {
  id: number;
  title: string;
  slug: string;
  content: string;
  meta_title: string;
  meta_description: string;
  noindex: number;
  show_in_footer: number;
  status: "draft" | "published";
  updated_at: string;
}

export interface MediaItem {
  id: number;
  filename: string;
  mime: string;
  size: number;
  width: number;
  height: number;
  alt: string;
  created_at: string;
}

export interface Redirect {
  id: number;
  source: string;
  destination: string;
  status_code: number;
  hits: number;
  created_at: string;
}
