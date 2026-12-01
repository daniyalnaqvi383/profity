"use client";

import { useState } from "react";

export default function TagInput({ value, onChange, suggestions }: { value: string[]; onChange: (v: string[]) => void; suggestions: string[] }) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const t = raw.trim().replace(/,$/, "");
    if (!t) return;
    if (!value.some((v) => v.toLowerCase() === t.toLowerCase())) onChange([...value, t]);
    setText("");
  };
  const matches = text
    ? suggestions.filter((s) => s.toLowerCase().includes(text.toLowerCase()) && !value.some((v) => v.toLowerCase() === s.toLowerCase())).slice(0, 6)
    : [];
  return (
    <div>
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-line bg-white p-2 focus-within:border-brand">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-brand-soft py-1 pl-3 pr-1.5 text-sm font-medium text-brand-ink">
            {t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((v) => v !== t))} className="grid h-5 w-5 place-items-center rounded-full hover:bg-brand/15">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(text);
            } else if (e.key === "Backspace" && !text && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => add(text)}
          placeholder={value.length ? "" : "Add tags, press Enter"}
          aria-label="Add tag"
          className="min-w-24 flex-1 px-1 py-1 text-sm focus:outline-none"
        />
      </div>
      {matches.length ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {matches.map((m) => (
            <button key={m} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => add(m)} className="rounded-full border border-line px-2.5 py-0.5 text-xs font-medium hover:border-brand">
              + {m}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
