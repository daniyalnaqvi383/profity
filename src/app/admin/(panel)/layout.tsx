import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { logoutAction } from "../actions";
import AdminNav from "@/components/admin/AdminNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const s = await getSettings();
  return (
    <div className="flex min-h-dvh flex-col bg-surface lg:flex-row">
      <aside className="flex shrink-0 flex-col bg-ink text-white/80 lg:sticky lg:top-0 lg:h-dvh lg:w-64">
        <div className="flex items-center justify-between gap-3 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-2.5 font-bold text-white">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand">{s.siteName.charAt(0)}</span>
            <span className="truncate">{s.siteName}</span>
          </Link>
          <a href="/" target="_blank" className="text-xs font-semibold text-white/60 hover:text-white lg:hidden">View site</a>
        </div>
        <AdminNav />
        <div className="mt-auto hidden border-t border-white/10 px-5 py-4 text-sm lg:block">
          <a href="/" target="_blank" className="block font-semibold text-white hover:underline">View site</a>
          <p className="mt-2 truncate text-xs text-white/50">{session.email}</p>
          <form action={logoutAction}>
            <button className="mt-2 text-xs font-semibold text-white/70 hover:text-white">Sign out</button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
