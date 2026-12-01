"use client";

import { useState } from "react";
import type { SeoResult, SeoCheck } from "@/lib/seo-analyzer";
import { CharCounter, inputCls, labelCls, hintCls, btnSecondary } from "./ui";
import MediaPicker from "./MediaPicker";

export interface SeoFields {
  focus_keyword: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string;
  noindex: boolean;
  og_title: string;
  og_description: string;
  og_image: string;
  secondary_keywords: string;
  schema_type: string;
  nofollow: boolean;
}

interface Props {
  fields: SeoFields;
  set: <K extends keyof SeoFields>(k: K, v: SeoFields[K]) => void;
  result: SeoResult;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage: string;
  siteName: string;
  siteUrl: string;
  separator: string;
  pathPrefix: string; // "/blog/" for posts, "/" for pages
  showKeyword?: boolean;
  generatedTitle?: string;
  onSuggestDescription?: () => void;
}

const toneDot: Record<SeoCheck["status"], string> = { good: "bg-good", ok: "bg-ok", bad: "bg-bad" };
const groupLabel: Record<SeoCheck["group"], string> = {
  keyword: "Focus keyword",
  meta: "Title, description and URL",
  content: "Content",
  readability: "Readability",
};

export function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const color = score >= 80 ? "var(--color-good)" : score >= 50 ? "var(--color-ok)" : "var(--color-bad)";
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--color-surface)" strokeWidth="7" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * score) / 100} />
      </svg>
      <span className="absolute text-lg font-bold tabular-nums" style={{ color }}>{score}</span>
    </div>
  );
}

export default function SeoPanel(p: Props) {
  const [tab, setTab] = useState<"search" | "social" | "analysis">("search");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [picker, setPicker] = useState(false);
  const f = p.fields;
  const seoTitle = f.meta_title || p.title;
  const fullTitle = p.generatedTitle ?? `${seoTitle} ${p.separator} ${p.siteName}`;
  const desc = f.meta_description || p.excerpt;
  let host = "example.com";
  try {
    host = new URL(p.siteUrl).host;
  } catch {}
  const crumbPath = `${p.pathPrefix}${p.slug || "your-post"}`.split("/").filter(Boolean).join(" › ");
  const ogImage = f.og_image || p.featuredImage;

  const groups = (["keyword", "meta", "content", "readability"] as const).map((g) => ({
    g,
    checks: p.result.checks.filter((c) => c.group === g).sort((a, b) => ["bad", "ok", "good"].indexOf(a.status) - ["bad", "ok", "good"].indexOf(b.status)),
  }));
  const problems = p.result.checks.filter((c) => c.status !== "good").length;

  return (
    <section id="seo" className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 pt-4">
        <h2 className="pb-3 text-lg font-bold">SEO</h2>
        <div role="tablist" className="flex gap-1">
          {(
            [
              ["search", "Search appearance"],
              ["social", "Social sharing"],
              ["analysis", `Analysis${problems ? ` (${problems})` : ""}`],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`-mb-px border-b-2 px-3 pb-3 text-sm font-semibold ${tab === k ? "border-brand text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "search" ? (
        <div className="space-y-6 p-5">
          {p.showKeyword !== false ? (
            <div>
              <label className={labelCls} htmlFor="kw">Focus keyword</label>
              <input id="kw" className={inputCls} value={f.focus_keyword} onChange={(e) => p.set("focus_keyword", e.target.value)} placeholder="The main search query this article should rank for" />
              <p className={hintCls}>Pick one phrase people actually search, such as “how to write a cold email”. Use a different keyword for every post.</p>
              <label className={`${labelCls} mt-4`} htmlFor="kw2">Related keywords</label>
              <input id="kw2" className={inputCls} value={f.secondary_keywords} onChange={(e) => p.set("secondary_keywords", e.target.value)} placeholder="cold outreach, sales email template, follow-up email" />
              <p className={hintCls}>2–4 synonyms or sub-topics, separated by commas. The analysis checks each one is used in the article.</p>
            </div>
          ) : null}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold">Google preview</p>
              <div className="flex gap-1 rounded-md bg-surface p-0.5 text-xs font-semibold">
                {(["desktop", "mobile"] as const).map((d) => (
                  <button key={d} type="button" onClick={() => setDevice(d)} className={`rounded px-2.5 py-1 capitalize ${device === d ? "bg-white shadow-sm" : "text-ink-3"}`}>{d}</button>
                ))}
              </div>
            </div>
            <div className={`rounded-xl border border-line p-4 ${device === "mobile" ? "max-w-[380px]" : ""}`} style={{ fontFamily: "Arial, sans-serif" }}>
              <div className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-surface text-xs font-bold text-brand">{p.siteName.charAt(0)}</span>
                <div className="leading-tight">
                  <p className="text-[14px] text-[#202124]">{p.siteName}</p>
                  <p className="text-[12px] text-[#4d5156]">{host} › {crumbPath}</p>
                </div>
              </div>
              <p className={`mt-2 text-[#1a0dab] ${device === "mobile" ? "text-[18px] leading-6 line-clamp-2" : "max-w-[600px] truncate text-[20px] leading-[26px]"}`}>{fullTitle}</p>
              <p className="mt-1 text-[14px] leading-[22px] text-[#4d5156] line-clamp-2 max-w-[600px]">
                {desc || <span className="italic">Google will pick text from the page. Write a meta description to control this snippet.</span>}
              </p>
            </div>
          </div>

          <div>
            <label className={labelCls} htmlFor="mt">SEO title</label>
            <input id="mt" className={inputCls} value={f.meta_title} onChange={(e) => p.set("meta_title", e.target.value)} placeholder={p.title || "Defaults to the post title"} />
            <CharCounter value={seoTitle} min={30} max={60} />
            <p className={hintCls}>Shown as the blue link in Google. Put the focus keyword near the start. The site name is added automatically.</p>
          </div>

          <div>
            <div className="flex items-end justify-between">
              <label className={labelCls} htmlFor="md">Meta description</label>
              {p.onSuggestDescription ? (
                <button type="button" onClick={p.onSuggestDescription} className="mb-1.5 text-xs font-semibold text-brand hover:underline">Use excerpt</button>
              ) : null}
            </div>
            <textarea id="md" rows={3} className={inputCls} value={f.meta_description} onChange={(e) => p.set("meta_description", e.target.value)} placeholder="Summarise what the reader gets and why they should click." />
            <CharCounter value={f.meta_description} min={120} max={160} />
          </div>

          <details className="rounded-lg border border-line px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold">Advanced</summary>
            <div className="mt-4 space-y-4">
              <div>
                <label className={labelCls} htmlFor="cu">Canonical URL</label>
                <input id="cu" className={inputCls} value={f.canonical_url} onChange={(e) => p.set("canonical_url", e.target.value)} placeholder={`${p.siteUrl}${p.pathPrefix}${p.slug}`} />
                <p className={hintCls}>Leave empty. Only set this if the article was first published on another site.</p>
              </div>
              {p.showKeyword !== false ? (
                <div>
                  <label className={labelCls} htmlFor="st">Structured data type</label>
                  <select id="st" className={inputCls} value={f.schema_type} onChange={(e) => p.set("schema_type", e.target.value)}>
                    <option value="BlogPosting">Blog post (default)</option>
                    <option value="Article">Article (guides, evergreen content)</option>
                    <option value="NewsArticle">News article (timely reporting)</option>
                    <option value="TechArticle">Technical article (how-to, documentation)</option>
                  </select>
                  <p className={hintCls}>Tells Google what kind of content this is. FAQ and breadcrumb data are added automatically.</p>
                </div>
              ) : null}
              <label className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--color-brand)]" checked={f.noindex} onChange={(e) => p.set("noindex", e.target.checked)} />
                <span>
                  <span className="block text-sm font-semibold">Hide from search engines (noindex)</span>
                  <span className={hintCls}>The page stays live but is removed from Google and the sitemap.</span>
                </span>
              </label>
              {p.showKeyword !== false ? (
                <label className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--color-brand)]" checked={f.nofollow} onChange={(e) => p.set("nofollow", e.target.checked)} />
                  <span>
                    <span className="block text-sm font-semibold">Don&rsquo;t follow links on this page (nofollow)</span>
                    <span className={hintCls}>Rarely needed. Use for pages made mostly of paid or untrusted links.</span>
                  </span>
                </label>
              ) : null}
            </div>
          </details>
        </div>
      ) : null}

      {tab === "social" ? (
        <div className="grid gap-6 p-5 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            <div>
              <label className={labelCls} htmlFor="ogt">Social title</label>
              <input id="ogt" className={inputCls} value={f.og_title} onChange={(e) => p.set("og_title", e.target.value)} placeholder={seoTitle} />
              <p className={hintCls}>Used on Facebook, LinkedIn, X and WhatsApp. Defaults to the SEO title.</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="ogd">Social description</label>
              <textarea id="ogd" rows={3} className={inputCls} value={f.og_description} onChange={(e) => p.set("og_description", e.target.value)} placeholder={desc} />
            </div>
            <div>
              <p className={labelCls}>Social image</p>
              <div className="flex gap-2">
                <button type="button" className={btnSecondary} onClick={() => setPicker(true)}>{f.og_image ? "Change image" : "Choose image"}</button>
                {f.og_image ? <button type="button" className={btnSecondary} onClick={() => p.set("og_image", "")}>Use featured image</button> : null}
              </div>
              <p className={hintCls}>Best at 1200 × 630 pixels. Without one, the featured image or an automatic title card is used.</p>
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Preview</p>
            <div className="overflow-hidden rounded-xl border border-line">
              {ogImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ogImage} alt="" className="aspect-[1.91/1] w-full object-cover" />
              ) : (
                <div className="grid aspect-[1.91/1] place-items-center bg-surface px-6 text-center font-bold">{f.og_title || seoTitle || "Automatic title card"}</div>
              )}
              <div className="bg-surface/70 px-4 py-3">
                <p className="text-xs uppercase text-ink-3">{host}</p>
                <p className="mt-0.5 font-semibold leading-snug line-clamp-2">{f.og_title || seoTitle || "Post title"}</p>
                <p className="mt-0.5 text-sm text-ink-2 line-clamp-1">{f.og_description || desc}</p>
              </div>
            </div>
          </div>
          <MediaPicker open={picker} onClose={() => setPicker(false)} title="Social image" onSelect={(img) => p.set("og_image", img.url)} />
        </div>
      ) : null}

      {tab === "analysis" ? (
        <div className="p-5">
          <div className="mb-6 flex items-center gap-4">
            <ScoreRing score={p.result.score} />
            <div>
              <p className="font-bold">{p.result.score >= 80 ? "Great, this page is well optimised." : p.result.score >= 50 ? "Good start. Fix the items below to improve." : "Needs work before publishing."}</p>
              <p className="text-sm text-ink-2">
                {p.result.stats.words} words, keyword used {p.result.stats.keywordCount}× ({p.result.stats.density.toFixed(1)}%), {p.result.stats.internalLinks} internal and {p.result.stats.externalLinks} outbound links, reading ease {p.result.stats.readingEase.toFixed(0)}/100.
              </p>
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {groups.filter((g) => g.checks.length).map(({ g, checks }) => (
              <div key={g}>
                <h3 className="mb-2 text-sm font-bold">{groupLabel[g]}</h3>
                <ul className="space-y-2">
                  {checks.map((c) => (
                    <li key={c.id} className="flex gap-2.5 text-sm leading-snug">
                      <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${toneDot[c.status]}`} aria-label={c.status === "good" ? "Good" : c.status === "ok" ? "Could improve" : "Problem"} />
                      <span className={c.status === "good" ? "text-ink-2" : "text-ink"}>{c.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
