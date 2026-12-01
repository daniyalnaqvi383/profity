import Link from "next/link";
import Image from "next/image";
import type { PostSummary } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import CoverImage from "./CoverImage";

export function CategoryLink({ post, className = "" }: { post: PostSummary; className?: string }) {
  if (!post.category_slug) return null;
  return (
    <Link
      href={`/category/${post.category_slug}`}
      className={`relative z-10 inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-brand ${className}`}
    >
      <span className="h-3 w-1.5 rounded-full" style={{ background: post.category_color || "var(--color-brand)" }} aria-hidden="true" />
      {post.category_name}
    </Link>
  );
}

function Byline({ post, withAvatar = false }: { post: PostSummary; withAvatar?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-ink-3">
      {withAvatar && post.author_avatar ? (
        <Image src={post.author_avatar} alt="" width={28} height={28} className="rounded-full" />
      ) : null}
      {post.author_name ? <span className="text-ink-2 font-medium">{post.author_name}</span> : null}
      {post.author_name ? <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" /> : null}
      <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at, { month: "short", day: "numeric", year: "numeric" })}</time>
      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
      <span>{post.reading_time} min read</span>
    </div>
  );
}

/** Large lead story for the top of the homepage. */
export function LeadPost({ post }: { post: PostSummary }) {
  return (
    <article className="group relative">
      <CoverImage
        src={post.featured_image}
        alt={post.featured_image_alt || post.title}
        color={post.category_color}
        label={post.title}
        sizes="(min-width: 1024px) 760px, 100vw"
        priority
      />
      <div className="mt-6">
        <CategoryLink post={post} />
        <h2 className="mt-3 text-[clamp(1.75rem,1.1rem+2.2vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.02em] text-balance">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline decoration-2 underline-offset-[6px]">
            {post.title}
          </Link>
        </h2>
        <p className="mt-4 font-serif text-lg text-ink-2 leading-relaxed max-w-2xl">{post.excerpt}</p>
        <div className="mt-5">
          <Byline post={post} withAvatar />
        </div>
      </div>
    </article>
  );
}

/** Compact row with a small thumbnail. */
export function CompactPost({ post }: { post: PostSummary }) {
  return (
    <article className="group relative grid grid-cols-[1fr_96px] sm:grid-cols-[1fr_120px] gap-4 items-start">
      <div>
        <CategoryLink post={post} className="text-xs" />
        <h3 className="mt-1.5 text-[1.0625rem] font-semibold leading-snug text-pretty">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-4">
            {post.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-2 text-xs text-ink-3">
          <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at, { month: "short", day: "numeric" })}</time>
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
          <span>{post.reading_time} min read</span>
        </p>
      </div>
      <CoverImage
        src={post.featured_image}
        alt=""
        color={post.category_color}
        sizes="120px"
        className="rounded-lg aspect-[4/3]!"
      />
    </article>
  );
}

/** Standard grid card. */
export function PostCard({ post, headingLevel = 3 }: { post: PostSummary; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative flex flex-col">
      <CoverImage
        src={post.featured_image}
        alt={post.featured_image_alt || post.title}
        color={post.category_color}
        label={post.title}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
      />
      <div className="mt-4 flex flex-1 flex-col">
        <CategoryLink post={post} />
        <H className="mt-2 text-xl font-bold leading-snug tracking-[-0.01em] text-pretty">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-4">
            {post.title}
          </Link>
        </H>
        <p className="mt-2 font-serif text-[1.0625rem] text-ink-2 leading-relaxed line-clamp-3">{post.excerpt}</p>
        <div className="mt-auto pt-4">
          <Byline post={post} />
        </div>
      </div>
    </article>
  );
}

export function PostGrid({ posts, headingLevel = 3 }: { posts: PostSummary[]; headingLevel?: 2 | 3 }) {
  return (
    <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p) => (
        <PostCard key={p.id} post={p} headingLevel={headingLevel} />
      ))}
    </div>
  );
}
