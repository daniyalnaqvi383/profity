"use server";

import { run } from "@/lib/db";

export interface SubscribeState {
  status: "idle" | "success" | "error";
  message: string;
}

export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  // Honeypot: real people never fill this hidden field.
  if (String(formData.get("company") ?? "")) return { status: "success", message: "You're subscribed." };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    return { status: "error", message: "Enter a valid email address, like name@example.com." };
  }
  await run("INSERT OR IGNORE INTO subscribers (email) VALUES (?)", [email]);
  return { status: "success", message: "You're subscribed. Look out for our next issue." };
}
