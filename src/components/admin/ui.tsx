"use client";

import { useFormStatus } from "react-dom";

export const inputCls =
  "w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[0.95rem] text-ink placeholder:text-ink-3/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15";
export const labelCls = "mb-1.5 block text-sm font-semibold text-ink";
export const hintCls = "mt-1.5 text-xs text-ink-3";
export const btnPrimary =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-60";
export const btnSecondary =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-ink-3 disabled:opacity-60";
export const btnDanger =
  "inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-semibold text-bad hover:bg-bad/10";

export function SubmitButton({ children, pendingText, className = btnPrimary }: { children: React.ReactNode; pendingText?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingText ?? "Saving…" : children}
    </button>
  );
}

export function ConfirmButton({ children, message, className = btnDanger }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function CharCounter({ value, min, max }: { value: string; min: number; max: number }) {
  const n = value.length;
  const tone = n === 0 ? "bg-line" : n < min ? "bg-ok" : n > max ? "bg-bad" : "bg-good";
  const pct = Math.min(100, (n / max) * 100);
  return (
    <div className="mt-2 flex items-center gap-3">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs tabular-nums ${n > max ? "text-bad font-semibold" : "text-ink-3"}`}>
        {n} / {min}–{max}
      </span>
    </div>
  );
}

export function FormMessage({ state }: { state: { ok: boolean; message: string } | null }) {
  if (!state?.message) return null;
  return (
    <p role="status" className={`rounded-lg px-3.5 py-2.5 text-sm font-medium ${state.ok ? "bg-good/10 text-good" : "bg-bad/10 text-bad"}`}>
      {state.message}
    </p>
  );
}

export function ScoreBadge({ score, size = "sm" }: { score: number; size?: "sm" | "lg" }) {
  const tone = score >= 80 ? "text-good bg-good/10" : score >= 50 ? "text-ok bg-ok/10" : "text-bad bg-bad/10";
  return (
    <span className={`inline-flex items-center justify-center rounded-full font-bold tabular-nums ${tone} ${size === "lg" ? "h-9 min-w-14 px-3 text-base" : "h-6 min-w-10 px-2 text-xs"}`}>
      {score}
    </span>
  );
}
