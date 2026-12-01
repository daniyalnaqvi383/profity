"use client";

import { useActionState } from "react";
import { subscribe, type SubscribeState } from "@/app/actions";

const initial: SubscribeState = { status: "idle", message: "" };

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [state, action, pending] = useActionState(subscribe, initial);
  if (state.status === "success") {
    return (
      <p role="status" className="rounded-xl bg-white/70 px-5 py-4 font-semibold text-ink">
        {state.message}
      </p>
    );
  }
  return (
    <form action={action} className={compact ? "space-y-2" : ""} noValidate>
      <div className={`flex ${compact ? "flex-col" : "flex-col sm:flex-row"} gap-3`}>
        <label htmlFor={compact ? "nl-email-c" : "nl-email"} className="sr-only">
          Email address
        </label>
        <input
          id={compact ? "nl-email-c" : "nl-email"}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={state.status === "error"}
          aria-describedby="nl-msg"
          className="h-12 flex-1 rounded-full border border-ink/15 bg-white px-5 text-base text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
        />
        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button
          type="submit"
          disabled={pending}
          className="h-12 shrink-0 rounded-full bg-ink px-7 font-semibold text-white hover:bg-brand disabled:opacity-60"
        >
          {pending ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p id="nl-msg" role="alert" className="mt-2 min-h-5 text-sm font-medium text-bad">
        {state.status === "error" ? state.message : ""}
      </p>
    </form>
  );
}

export default function NewsletterBand({ title, text }: { title: string; text: string }) {
  return (
    <section id="newsletter" aria-labelledby="newsletter-title" className="bg-sun">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:px-8 lg:py-16">
        <div>
          <h2 id="newsletter-title" className="text-[clamp(1.75rem,1.2rem+1.8vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.02em] text-ink text-balance">
            {title}
          </h2>
          <p className="mt-3 max-w-xl font-serif text-lg text-ink/80">{text}</p>
        </div>
        <NewsletterForm />
      </div>
    </section>
  );
}
