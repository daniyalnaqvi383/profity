"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { savePost, type PostInput } from "@/app/admin/actions";
import { analyzeSeo } from "@/lib/seo-analyzer";
import { slugify, stripHtml, truncate } from "@/lib/utils";
import RichTextEditor, { type LinkTarget } from "./RichTextEditor";
import SeoPanel, { ScoreRing } from "./SeoPanel";
import TagInput from "./TagInput";
import MediaPicker from "./MediaPicker";
import { btnPrimary, btnSecondary, inputCls, labelCls, hintCls, CharCounter } from "./ui";

interface Props {
  initial: PostInput;
  categories: { id: number; name: string }[];
  authors: { id: number; name: string }[];
  allTags: string[];
  seoContext: { otherKeywords: string[]; otherTitles: string[]; otherDescriptions: string[] };
  linkTargets: LinkTarget[];
  featuredWidth: number;
  site: { name: string; url: string; separator: string };
  isPublishedLive: boolean;
}

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

const panel = "rounded-xl border border-line bg-white p-5";

export default function PostEditor({ initial, categories, authors, allTags, seoContext, linkTargets, featuredWidth, site, isPublishedLive }: Props) {
  const router = useRouter();
  const [data, setData] = useState<PostInput>(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();
  const [picker, setPicker] = useState(false);
  const [debounced, setDebounced] = useState(initial);
  const [savedSlug, setSavedSlug] = useState(initial.slug);
  const [imgWidth, setImgWidth] = useState(featuredWidth);
  const [minorEdit, setMinorEdit] = useState(false);

  const set = <K extends keyof PostInput>(k: K, v: PostInput[K]) => {
    setData((d) => {
      const next = { ...d, [k]: v };
      if (k === "title" && !slugTouched) next.slug = slugify(String(v));
      return next;
    });
    setDirty(true);
  };

  // Debounce the analysis so typing stays smooth on long articles.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(data), 300);
    return () => clearTimeout(t);
  }, [data]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const result = useMemo(
    () =>
      analyzeSeo({
        title: debounced.title,
        metaTitle: debounced.meta_title,
        metaDescription: debounced.meta_description,
        slug: debounced.slug,
        focusKeyword: debounced.focus_keyword,
        content: debounced.content,
        excerpt: debounced.excerpt,
        featuredImage: debounced.featured_image,
        featuredImageAlt: debounced.featured_image_alt,
        featuredImageWidth: imgWidth,
        siteUrl: site.url,
        siteName: site.name,
        secondaryKeywords: debounced.secondary_keywords.split(",").map((k) => k.trim()).filter(Boolean),
        faqs: debounced.faqs,
        keyTakeaways: debounced.key_takeaways,
        ...seoContext,
      }),
    [debounced, site, seoContext, imgWidth],
  );
  const problems = result.checks.filter((c) => c.status === "bad").slice(0, 4);
  const counts = {
    good: result.checks.filter((c) => c.status === "good").length,
    ok: result.checks.filter((c) => c.status === "ok").length,
    bad: result.checks.filter((c) => c.status === "bad").length,
  };

  const save = (status: "draft" | "published") => {
    setMsg(null);
    start(async () => {
      const res = await savePost({ ...data, status, minor_edit: minorEdit });
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) {
        setDirty(false);
        setMinorEdit(false);
        setData((d) => ({ ...d, status, slug: res.slug ?? d.slug, id: res.id }));
        setSavedSlug(res.slug ?? data.slug);
        if (!initial.id && res.id) router.replace(`/admin/posts/${res.id}`);
        else router.refresh();
      }
    });
  };

  const setFaq = (i: number, patch: Partial<{ q: string; a: string }>) =>
    set("faqs", data.faqs.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const moveFaq = (i: number, dir: -1 | 1) => {
    const next = [...data.faqs];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    set("faqs", next);
  };

  const now = new Date().toISOString();
  const scheduled = data.published_at && new Date(data.published_at).toISOString() > now;
  const slugChangedLive = isPublishedLive && data.slug !== savedSlug;

  return (
    <div>
      <div className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-line bg-white/95 px-6 py-3 backdrop-blur lg:px-10">
        <Link href="/admin/posts" className="text-sm font-semibold text-ink-2 hover:text-ink">Posts</Link>
        <span className="text-ink-3">/</span>
        <span className="max-w-xs truncate text-sm font-semibold">{data.title || "New post"}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${data.status === "published" ? (scheduled ? "bg-sun-soft text-ok" : "bg-good/10 text-good") : "bg-surface text-ink-2"}`}>
          {data.status === "published" ? (scheduled ? "Scheduled" : "Published") : "Draft"}
        </span>
        {dirty ? <span className="text-xs text-ink-3">Unsaved changes</span> : null}
        <div className="ml-auto flex items-center gap-2">
          {msg ? <span role="status" className={`text-sm font-medium ${msg.ok ? "text-good" : "text-bad"}`}>{msg.text}</span> : null}
          {data.id && data.status === "published" ? (
            <a href={`/blog/${savedSlug}`} target="_blank" className={btnSecondary}>View post</a>
          ) : null}
          {data.status === "published" ? (
            <button type="button" className={btnSecondary} disabled={pending} onClick={() => save("draft")}>Unpublish</button>
          ) : (
            <button type="button" className={btnSecondary} disabled={pending} onClick={() => save("draft")}>Save draft</button>
          )}
          <button type="button" className={btnPrimary} disabled={pending} onClick={() => save("published")}>
            {pending ? "Saving…" : data.status === "published" ? "Update" : scheduled ? "Schedule" : "Publish"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 px-6 py-6 lg:px-10 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <div className={panel}>
            <label htmlFor="title" className="sr-only">Title</label>
            <textarea
              id="title"
              rows={1}
              value={data.title}
              onChange={(e) => set("title", e.target.value.replace(/\n/g, ""))}
              placeholder="Post title"
              className="field-sizing-content w-full resize-none text-3xl font-extrabold leading-tight tracking-[-0.02em] placeholder:text-ink-3/60 focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center gap-1 text-sm text-ink-3">
              <span>{site.url.replace(/^https?:\/\//, "")}/blog/</span>
              <input
                aria-label="URL slug"
                value={data.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value) + (e.target.value.endsWith("-") ? "-" : ""));
                }}
                onBlur={() => set("slug", slugify(data.slug || data.title))}
                className="min-w-40 flex-1 rounded border border-transparent px-1.5 py-0.5 font-medium text-ink hover:border-line focus:border-brand focus:outline-none"
              />
            </div>
            {slugChangedLive ? (
              <p className="mt-2 rounded-md bg-sun-soft px-3 py-2 text-xs text-ink">
                Changing the URL of a live post: a 301 redirect from the old URL will be created automatically so you keep its rankings.
              </p>
            ) : null}
          </div>

          <RichTextEditor value={data.content} onChange={(html) => set("content", html)} linkTargets={linkTargets.filter((t) => t.id !== data.id)} placeholder="Write your article. Use H2 headings for each main section." />

          <div className={panel}>
            <label htmlFor="excerpt" className={labelCls}>Excerpt</label>
            <textarea id="excerpt" rows={3} className={inputCls} value={data.excerpt} onChange={(e) => set("excerpt", e.target.value)} placeholder="A one or two sentence summary shown on the homepage, category pages and in the RSS feed." />
            <CharCounter value={data.excerpt} min={80} max={200} />
          </div>

          <div className={panel}>
            <label htmlFor="takeaways" className={labelCls}>Key takeaways</label>
            <textarea
              id="takeaways"
              rows={4}
              className={inputCls}
              value={data.key_takeaways}
              onChange={(e) => set("key_takeaways", e.target.value)}
              placeholder={"One takeaway per line, for example:\nPick one focus keyword per article\nAnswer the question in the first paragraph"}
            />
            <p className={hintCls}>3–5 short points, one per line. Shown in a summary box at the top of the article. Clear summaries are what featured snippets and AI answers quote.</p>
          </div>

          <section className={panel} aria-labelledby="faq-title">
            <div className="flex items-center justify-between">
              <h2 id="faq-title" className="text-sm font-semibold">Frequently asked questions</h2>
              <span className="text-xs text-ink-3">{data.faqs.filter((f) => f.q.trim() && f.a.trim()).length} added</span>
            </div>
            <p className={hintCls}>Answer the questions people type into Google about this topic (check “People also ask”). Shown at the end of the article with FAQ structured data.</p>
            <ol className="mt-4 space-y-3">
              {data.faqs.map((f, i) => (
                <li key={i} className="rounded-lg border border-line p-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 space-y-2">
                      <input aria-label={`Question ${i + 1}`} className={inputCls} value={f.q} onChange={(e) => setFaq(i, { q: e.target.value })} placeholder="Question, written the way a person would ask it" />
                      <textarea aria-label={`Answer ${i + 1}`} rows={3} className={inputCls} value={f.a} onChange={(e) => setFaq(i, { a: e.target.value })} placeholder="A direct answer in 40–80 words. Start with the answer, then add detail." />
                    </div>
                    <div className="flex flex-col gap-1">
                      <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => moveFaq(i, -1)} className="grid h-7 w-7 place-items-center rounded-md text-ink-2 hover:bg-surface disabled:opacity-30">↑</button>
                      <button type="button" aria-label="Move down" disabled={i === data.faqs.length - 1} onClick={() => moveFaq(i, 1)} className="grid h-7 w-7 place-items-center rounded-md text-ink-2 hover:bg-surface disabled:opacity-30">↓</button>
                      <button type="button" aria-label="Remove question" onClick={() => set("faqs", data.faqs.filter((_, j) => j !== i))} className="grid h-7 w-7 place-items-center rounded-md text-bad hover:bg-bad/10">×</button>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <button type="button" className={`${btnSecondary} mt-3`} onClick={() => set("faqs", [...data.faqs, { q: "", a: "" }])}>Add a question</button>
          </section>

          <SeoPanel
            fields={data}
            set={(k, v) => set(k, v as never)}
            result={result}
            title={data.title}
            slug={data.slug}
            excerpt={data.excerpt}
            featuredImage={data.featured_image}
            siteName={site.name}
            siteUrl={site.url}
            separator={site.separator}
            pathPrefix="/blog/"
            onSuggestDescription={() => set("meta_description", truncate(data.excerpt || stripHtml(data.content), 158))}
          />
        </div>

        <aside className="space-y-5">
          <section className={panel}>
            <a href="#seo" className="flex items-center gap-4">
              <ScoreRing score={result.score} size={56} />
              <div>
                <h2 className="font-bold">SEO score</h2>
                <p className="text-sm text-ink-2">{result.score >= 80 ? "Well optimised" : result.score >= 50 ? "Could be better" : "Needs work"}</p>
              </div>
            </a>
            <p className="mt-3 flex gap-3 text-xs font-semibold">
              <span className="text-good">{counts.good} passed</span>
              <span className="text-ok">{counts.ok} to improve</span>
              <span className="text-bad">{counts.bad} problems</span>
            </p>
            {problems.length ? (
              <ul className="mt-3 space-y-2 border-t border-line pt-3">
                {problems.map((c) => (
                  <li key={c.id} className="flex gap-2 text-sm leading-snug">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-bad" aria-hidden="true" />
                    {c.label}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <section className={panel}>
            <h2 className="mb-4 font-bold">Publishing</h2>
            <label htmlFor="pubdate" className={labelCls}>Publish date</label>
            <input
              id="pubdate"
              type="datetime-local"
              className={inputCls}
              value={toLocalInput(data.published_at)}
              onChange={(e) => set("published_at", e.target.value ? new Date(e.target.value).toISOString() : null)}
            />
            <p className={hintCls}>Leave empty to publish now. Pick a future date to schedule.</p>
            <label className="mt-4 flex items-center gap-3 text-sm font-semibold">
              <input type="checkbox" className="h-4 w-4 accent-[var(--color-brand)]" checked={data.is_featured} onChange={(e) => set("is_featured", e.target.checked)} />
              Feature on the homepage
            </label>
            {isPublishedLive ? (
              <label className="mt-3 flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-brand)]" checked={minorEdit} onChange={(e) => setMinorEdit(e.target.checked)} />
                <span>
                  <span className="font-semibold">Minor edit</span>
                  <span className={`${hintCls} block`}>Keep the “Updated” date as it is. Tick for typo fixes; leave unticked when you improve the content.</span>
                </span>
              </label>
            ) : null}
          </section>

          <section className={panel}>
            <label htmlFor="cat" className={labelCls}>Category</label>
            <select id="cat" className={inputCls} value={data.category_id ?? ""} onChange={(e) => set("category_id", e.target.value ? Number(e.target.value) : null)}>
              <option value="">No category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <p className={`${labelCls} mt-4`}>Tags</p>
            <TagInput value={data.tags} onChange={(v) => set("tags", v)} suggestions={allTags} />
            <p className={hintCls}>Type a tag and press Enter. Use 2–5 per post and reuse existing tags so each topic page grows.</p>
            {allTags.filter((t) => !data.tags.some((x) => x.toLowerCase() === t.toLowerCase())).length ? (
              <div className="mt-3">
                <p className="mb-1.5 text-xs font-semibold text-ink-3">Your tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {allTags
                    .filter((t) => !data.tags.some((x) => x.toLowerCase() === t.toLowerCase()))
                    .slice(0, 14)
                    .map((t) => (
                      <button key={t} type="button" onClick={() => set("tags", [...data.tags, t])} className="rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-ink-2 hover:border-brand hover:text-brand">
                        + {t}
                      </button>
                    ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className={panel}>
            <h2 className="mb-3 font-bold">Featured image</h2>
            {data.featured_image ? (
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={data.featured_image} alt="" className="aspect-video w-full rounded-lg object-cover" />
                <label htmlFor="fialt" className={`${labelCls} mt-3`}>Alt text</label>
                <input id="fialt" className={inputCls} value={data.featured_image_alt} onChange={(e) => set("featured_image_alt", e.target.value)} placeholder="Describe the image" />
                <div className="mt-3 flex gap-2">
                  <button type="button" className={btnSecondary} onClick={() => setPicker(true)}>Replace</button>
                  <button type="button" className={btnSecondary} onClick={() => { set("featured_image", ""); set("featured_image_alt", ""); setImgWidth(0); }}>Remove</button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setPicker(true)} className="grid aspect-video w-full place-items-center rounded-lg border-2 border-dashed border-line text-sm font-semibold text-ink-2 hover:border-brand hover:text-brand">
                Set featured image
              </button>
            )}
            <p className={hintCls}>Use at least 1200 px wide. Shown on listings, social shares and Google Discover.</p>
            <MediaPicker
              open={picker}
              onClose={() => setPicker(false)}
              title="Featured image"
              onSelect={(img) => {
                set("featured_image", img.url);
                set("featured_image_alt", img.alt);
                setImgWidth(img.width ?? 0);
              }}
            />
          </section>

          <section className={panel}>
            <label htmlFor="auth" className={labelCls}>Author</label>
            <select id="auth" className={inputCls} value={data.author_id ?? ""} onChange={(e) => set("author_id", e.target.value ? Number(e.target.value) : null)}>
              <option value="">No author</option>
              {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <p className={hintCls}>A named author with a bio builds trust (E-E-A-T).</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
