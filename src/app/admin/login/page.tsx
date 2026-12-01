import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminCredentials, getSession } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getSession()) redirect("/admin");
  const { next = "/admin" } = await searchParams;
  let isDefault = false;
  try {
    isDefault = adminCredentials().isDefault;
  } catch {}
  return (
    <main className="grid flex-1 place-items-center bg-surface px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand text-xl font-bold text-white">A</span>
          <h1 className="mt-4 text-2xl font-bold">Sign in to the admin panel</h1>
        </div>
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <LoginForm next={next} />
        </div>
        {isDefault ? (
          <p className="mt-4 rounded-lg bg-sun-soft px-4 py-3 text-sm text-ink">
            Development login: <strong>admin@example.com</strong> / <strong>admin12345</strong>. Set ADMIN_EMAIL and ADMIN_PASSWORD in <code>.env.local</code> before going live.
          </p>
        ) : null}
      </div>
    </main>
  );
}
