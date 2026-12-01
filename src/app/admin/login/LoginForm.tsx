"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";
import { inputCls, labelCls, SubmitButton, btnPrimary } from "@/components/admin/ui";

export default function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(loginAction, { error: "" });
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className={labelCls}>Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className={inputCls} />
      </div>
      <div>
        <label htmlFor="password" className={labelCls}>Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={inputCls} />
      </div>
      {state.error ? <p role="alert" className="text-sm font-medium text-bad">{state.error}</p> : null}
      <SubmitButton pendingText="Signing in…" className={`${btnPrimary} w-full h-11`}>Sign in</SubmitButton>
    </form>
  );
}
