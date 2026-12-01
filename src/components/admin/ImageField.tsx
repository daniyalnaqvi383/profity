"use client";

import { useState } from "react";
import MediaPicker from "./MediaPicker";
import { btnSecondary, hintCls, labelCls } from "./ui";

/** Image chooser that submits its value through a hidden input in a regular form. */
export default function ImageField({ name, label, defaultValue, round = false, hint }: { name: string; label: string; defaultValue: string; round?: boolean; hint?: string }) {
  const [url, setUrl] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className={labelCls}>{label}</p>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-3">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className={`${round ? "h-16 w-16 rounded-full" : "h-16 max-w-40 rounded-lg"} border border-line object-cover`} />
        ) : (
          <span className={`${round ? "h-16 w-16 rounded-full" : "h-16 w-28 rounded-lg"} grid place-items-center border-2 border-dashed border-line text-xs text-ink-3`}>None</span>
        )}
        <button type="button" className={btnSecondary} onClick={() => setOpen(true)}>{url ? "Change" : "Choose"}</button>
        {url ? <button type="button" className={btnSecondary} onClick={() => setUrl("")}>Remove</button> : null}
      </div>
      {hint ? <p className={hintCls}>{hint}</p> : null}
      <MediaPicker open={open} onClose={() => setOpen(false)} title={label} onSelect={(img) => setUrl(img.url)} />
    </div>
  );
}
