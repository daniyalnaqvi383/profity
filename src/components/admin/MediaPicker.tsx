"use client";

import { useEffect, useId, useRef, useState } from "react";
import { listMediaAction } from "@/app/admin/actions";
import type { MediaItem } from "@/lib/types";
import { btnPrimary, btnSecondary, inputCls, labelCls, hintCls } from "./ui";

export interface PickedImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export async function uploadImage(file: File, alt = ""): Promise<PickedImage> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("alt", alt);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed.");
  return { url: data.url, alt: data.alt, width: data.width, height: data.height };
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (img: PickedImage) => void;
  title?: string;
}

export default function MediaPicker({ open, onClose, onSelect, title = "Add image" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const [tab, setTab] = useState<"upload" | "library" | "url">("upload");
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [selected, setSelected] = useState<PickedImage | null>(null);
  const [alt, setAlt] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (open && tab === "library" && items === null) {
      listMediaAction().then(setItems).catch(() => setItems([]));
    }
  }, [open, tab, items]);

  const reset = () => {
    setSelected(null);
    setAlt("");
    setUrl("");
    setError("");
  };

  const finish = (img: PickedImage) => {
    onSelect(img);
    reset();
    onClose();
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const img = await uploadImage(file, alt);
      setItems(null);
      setSelected({ url: img.url, alt, width: img.width, height: img.height });
      if (!alt) setAlt(file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " "));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const preview: PickedImage | null = tab === "url" ? (url ? { url, alt } : null) : selected;

  return (
    <dialog
      ref={ref}
      onClose={() => {
        reset();
        onClose();
      }}
      className="m-auto w-[min(760px,calc(100vw-2rem))] rounded-2xl p-0 backdrop:bg-ink/50"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-lg font-bold">{title}</h2>
        <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <div className="flex gap-1 border-b border-line px-5 pt-3">
        {(["upload", "library", "url"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              setError("");
            }}
            className={`-mb-px border-b-2 px-3 pb-2.5 text-sm font-semibold ${tab === t ? "border-brand text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}
          >
            {t === "upload" ? "Upload" : t === "library" ? "Media library" : "From URL"}
          </button>
        ))}
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-5">
        {tab === "upload" ? (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line px-6 py-10 text-center hover:border-brand">
            <span className="font-semibold">{busy ? "Uploading and optimising…" : selected ? "Uploaded. Choose another file to replace it." : "Choose an image or drop it here"}</span>
            <span className={hintCls}>JPG, PNG, WebP, GIF or AVIF up to 8 MB. Converted to WebP and resized automatically.</span>
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} disabled={busy} />
          </label>
        ) : null}
        {tab === "library" ? (
          items === null ? (
            <p className="text-ink-2">Loading…</p>
          ) : items.length === 0 ? (
            <p className="text-ink-2">No images yet. Upload one first.</p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {items.map((m) => {
                const u = `/media/${m.filename}`;
                const active = selected?.url === u;
                return (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => {
                      setSelected({ url: u, alt: m.alt, width: m.width, height: m.height });
                      setAlt(m.alt);
                    }}
                    className={`overflow-hidden rounded-lg border-2 ${active ? "border-brand" : "border-transparent"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u} alt={m.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                  </button>
                );
              })}
            </div>
          )
        ) : null}
        {tab === "url" ? (
          <div>
            <label className={labelCls} htmlFor={`${uid}-url`}>Image URL</label>
            <input id={`${uid}-url`} className={inputCls} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
          </div>
        ) : null}

        {preview ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-[180px_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview.url} alt="" className="aspect-[4/3] w-full rounded-lg bg-surface object-cover" />
            <div>
              <label className={labelCls} htmlFor={`${uid}-alt`}>Alt text</label>
              <input id={`${uid}-alt`} data-alt-input className={inputCls} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe what the image shows" />
              <p className={hintCls}>Describe the image for screen readers and Google Images. Include the focus keyword when it fits naturally.</p>
              {preview.width ? (
                <p className={`mt-2 text-xs font-medium ${preview.width >= 1200 ? "text-good" : "text-ok"}`}>
                  {preview.width} × {preview.height} px{preview.width >= 1200 ? "" : ". Under 1200 px wide: fine inside an article, too small for a featured image."}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
        {error ? <p role="alert" className="mt-4 text-sm font-medium text-bad">{error}</p> : null}
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-4">
        <button type="button" className={btnSecondary} onClick={() => ref.current?.close()}>Cancel</button>
        <button type="button" className={btnPrimary} disabled={!preview || busy} onClick={() => preview && finish({ ...preview, alt })}>
          Use this image
        </button>
      </div>
    </dialog>
  );
}
