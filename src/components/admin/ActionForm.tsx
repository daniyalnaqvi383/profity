"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/app/admin/actions";
import { FormMessage, SubmitButton } from "./ui";

export default function ActionForm({
  action, children, submitLabel, resetTo, className = "space-y-4",
}: {
  action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  submitLabel: string;
  resetTo?: string; // navigate here after a successful save
  className?: string;
}) {
  const [state, formAction] = useActionState(action, null);
  const router = useRouter();
  useEffect(() => {
    if (state?.ok && resetTo) router.replace(resetTo);
  }, [state, resetTo, router]);
  return (
    <form action={formAction} className={className}>
      {children}
      <FormMessage state={state} />
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
