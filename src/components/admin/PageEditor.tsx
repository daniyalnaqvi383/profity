"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { savePage, type PageInput } from "@/app/admin/actions";
import { analyzeSeo } from "@/lib/seo-analyzer";
import { slugify } from "@/lib/utils";
import RichTextEditor from "./RichTextEditor";
import SeoPanel from "./SeoPanel";
import { btnPrimary, btnSecondary } from "./ui";

export default function PageEditor({ initial, site }: { initial: PageInput; site: { name: string; url: string; separator: string } }) {
  const router = useRouter();
  const [d, setD] = useState(initial);
  const [touched, setTouched] = useState(!!initial.id);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof PageInput>(k: K, v: PageInput[K]) =>
    setD((x) => ({ ...x, [k]: v, ...(k === "title" && !touched ? { slug: slugify(String(v)) } : {}) }));

  const result = useMemo(
    () => analyzeSeo({ title: d.title, metaTitle: d.meta_title, metaDescription: d.meta_description, slug: d.slug, focusKeyword: "", content: d.content, excerpt: "x", featuredImage: "x", featuredImageAlt: "x", siteUrl: site.url }),
    [d, site.url],
  );
  const pageResult = { ...result, checks: result.checks.filter((c) => !c.id.startsWith("kw") && c.id !== "meta-image" && c.id !== "content-excerpt") };

  const save = (status: "draft" | "published") =>
    start(async () => {
      const res = await savePage({ ...d, status });
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) {
        setD((x) => ({ ...x, status, id: res.id, slug: res.slug ?? x.slug }));
        if (!initial.id && res.id) router.replace(`/admin/pages/${res.id}`);
        else router.refresh();
      }
    });

  return (
    <div>
      <div className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-line bg-white/95 px-6 py-3 backdrop-blur lg:px-10">
        <Link href="/admin/pages" className="text-sm font-semibold text-ink-2 hover:text-ink">Pages</Link>
        <span className="text-ink-3">/</span>
        <span className="max-w-xs truncate text-sm font-semibold">{d.title || "New page"}</span>
        <div className="ml-auto flex items-center gap-2">
          {msg ? <span role="status" className={`text-sm font-medium ${msg.ok ? "text-good" : "text-bad"}`}>{msg.text}</span> : null}
          {d.id && d.status === "published" ? <a href={`/${d.slug}`} target="_blank" className={btnSecondary}>View page</a> : null}
          <button type="button" className={btnSecondary} disabled={pending} onClick={() => save("draft")}>Save draft</button>
          <button type="button" className={btnPrimary} disabled={pending} onClick={() => save("published")}>{pending ? "Saving…" : d.status === "published" ? "Update" : "Publish"}</button>
        </div>
      </div>
      <div className="mx-auto max-w-5xl space-y-6 px-6 py-6 lg:px-10">
        <div className="rounded-xl border border-line bg-white p-5">
          <textarea
            rows={1}
            aria-label="Title"
            value={d.title}
            onChange={(e) => set("title", e.target.value.replace(/\n/g, ""))}
            placeholder="Page title"
            className="field-sizing-content w-full resize-none text-3xl font-extrabold tracking-[-0.02em] focus:outline-none"
          />
          <div className="mt-3 flex items-center gap-1 text-sm text-ink-3">
            <span>{site.url.replace(/^https?:\/\//, "")}/</span>
            <input aria-label="URL slug" value={d.slug} onChange={(e) => { setTouched(true); set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")); }} onBlur={() => set("slug", slugify(d.slug || d.title))} className="flex-1 rounded border border-transparent px-1.5 py-0.5 font-medium text-ink hover:border-line focus:border-brand focus:outline-none" />
          </div>
          <label className="mt-4 flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" className="h-4 w-4 accent-[var(--color-brand)]" checked={d.show_in_footer} onChange={(e) => set("show_in_footer", e.target.checked)} />
            Show a link in the site footer
          </label>
        </div>
        <RichTextEditor value={d.content} onChange={(h) => set("content", h)} />
        <SeoPanel
          fields={{ focus_keyword: "", meta_title: d.meta_title, meta_description: d.meta_description, canonical_url: "", noindex: d.noindex, og_title: "", og_description: "", og_image: "", secondary_keywords: "", schema_type: "", nofollow: false }}
          set={(k, v) => {
            if (k === "meta_title" || k === "meta_description" || k === "noindex") set(k, v as never);
          }}
          result={pageResult}
          title={d.title}
          slug={d.slug}
          excerpt=""
          featuredImage=""
          siteName={site.name}
          siteUrl={site.url}
          separator={site.separator}
          pathPrefix="/"
          showKeyword={false}
        />
      </div>
    </div>
  );
}
