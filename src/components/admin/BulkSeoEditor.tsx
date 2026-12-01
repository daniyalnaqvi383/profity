"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveBulkSeo } from "@/app/admin/actions";
import { btnPrimary, ScoreBadge } from "./ui";

interface Row {
  id: number;
  title: string;
  slug: string;
  status: string;
  seo_score: number;
  meta_title: string;
  meta_description: string;
  focus_keyword: string;
}

const cell = "w-full rounded-md border border-line bg-white px-2.5 py-1.5 text-sm focus:border-brand focus:outline-none";

function Len({ n, min, max }: { n: number; min: number; max: number }) {
  const tone = n === 0 ? "text-bad" : n < min || n > max ? "text-ok" : "text-good";
  return <span className={`text-xs tabular-nums ${tone}`}>{n} / {min}–{max}</span>;
}

export default function BulkSeoEditor({ posts }: { posts: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(posts);
  const [changed, setChanged] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState<"all" | "issues">("all");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const update = (id: number, patch: Partial<Row>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setChanged((c) => new Set(c).add(id));
  };

  const hasIssue = (r: Row) => {
    const t = (r.meta_title || r.title).length;
    const d = r.meta_description.length;
    return !r.focus_keyword || t < 30 || t > 60 || d < 120 || d > 160;
  };
  const visible = filter === "issues" ? rows.filter(hasIssue) : rows;
  const dupTitles = new Set(
    rows.map((r) => (r.meta_title || r.title).toLowerCase().trim()).filter((t, i, a) => t && a.indexOf(t) !== i),
  );

  const save = () =>
    start(async () => {
      const res = await saveBulkSeo(rows.filter((r) => changed.has(r.id)).map((r) => ({ id: r.id, meta_title: r.meta_title, meta_description: r.meta_description, focus_keyword: r.focus_keyword })));
      setMsg({ ok: res.ok, text: res.message });
      if (res.ok) {
        setChanged(new Set());
        router.refresh();
      }
    });

  return (
    <div className="px-6 py-6 lg:px-10">
      <div className="sticky top-0 z-10 -mx-2 mb-4 flex flex-wrap items-center gap-3 bg-surface/95 px-2 py-3 backdrop-blur">
        <div className="flex gap-1 rounded-lg border border-line bg-white p-1">
          {(["all", "issues"] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-md px-3 py-1.5 text-sm font-medium ${filter === f ? "bg-ink text-white" : "text-ink-2 hover:bg-surface"}`}>
              {f === "all" ? `All posts (${rows.length})` : `Needs attention (${rows.filter(hasIssue).length})`}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-3">
          {msg ? <span role="status" className={`text-sm font-medium ${msg.ok ? "text-good" : "text-bad"}`}>{msg.text}</span> : null}
          <span className="text-sm text-ink-2">{changed.size} changed</span>
          <button type="button" className={btnPrimary} disabled={pending || changed.size === 0} onClick={save}>
            {pending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {visible.map((r) => {
          const t = r.meta_title || r.title;
          return (
            <div key={r.id} className={`grid gap-3 rounded-xl border bg-white p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_220px] ${changed.has(r.id) ? "border-brand" : "border-line"}`}>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ScoreBadge score={r.seo_score} />
                  <Link href={`/admin/posts/${r.id}`} className="truncate text-sm font-semibold hover:text-brand">{r.title}</Link>
                </div>
                <p className="mt-1 truncate text-xs text-ink-3">/blog/{r.slug}{r.status === "draft" ? " (draft)" : ""}</p>
                <label className="mt-3 block text-xs font-semibold text-ink-2" htmlFor={`t-${r.id}`}>SEO title</label>
                <input id={`t-${r.id}`} className={cell} value={r.meta_title} placeholder={r.title} onChange={(e) => update(r.id, { meta_title: e.target.value })} />
                <div className="mt-1 flex justify-between">
                  <Len n={t.length} min={30} max={60} />
                  {dupTitles.has(t.toLowerCase().trim()) ? <span className="text-xs font-semibold text-bad">Duplicate title</span> : null}
                </div>
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-ink-2" htmlFor={`d-${r.id}`}>Meta description</label>
                <textarea id={`d-${r.id}`} rows={4} className={cell} value={r.meta_description} onChange={(e) => update(r.id, { meta_description: e.target.value })} />
                <Len n={r.meta_description.length} min={120} max={160} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-2" htmlFor={`k-${r.id}`}>Focus keyword</label>
                <input id={`k-${r.id}`} className={cell} value={r.focus_keyword} onChange={(e) => update(r.id, { focus_keyword: e.target.value })} />
                {!r.focus_keyword ? <span className="text-xs text-bad">Not set</span> : null}
              </div>
            </div>
          );
        })}
        {visible.length === 0 ? <p className="rounded-xl border border-line bg-white px-5 py-10 text-center text-ink-2">Every post has a keyword, a title of 30–60 characters and a description of 120–160 characters.</p> : null}
      </div>
    </div>
  );
}
