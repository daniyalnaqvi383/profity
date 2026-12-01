import Link from "next/link";
import Image from "next/image";
import { getCategories, getSettings } from "@/lib/data";
import MobileMenu from "./MobileMenu";

export function Logo({
  name,
  logoUrl,
  light = false,
  className = "h-12 sm:h-14 w-auto object-contain",
}: {
  name: string;
  logoUrl?: string;
  light?: boolean;
  className?: string;
}) {
  const logo = logoUrl || "/brand-logo.png?v=2";
  if (logo) {
    return (
      <Image
        src={logo}
        alt={name || "Monetizo Blog"}
        width={200}
        height={120}
        className={`${className} transition-transform duration-200 hover:scale-[1.03]`}
        priority
        unoptimized
      />
    );
  }
  return (
    <span className={`inline-flex items-center gap-2 text-[1.45rem] font-extrabold tracking-[-0.03em] ${light ? "text-white" : "text-ink"}`}>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white text-lg font-black shadow-sm" aria-hidden="true">
        {name.charAt(0)}
      </span>
      {name}
    </span>
  );
}

export default async function Header() {
  const [s, categories] = await Promise.all([getSettings(), getCategories()]);
  const nav = categories.filter((c) => c.show_in_nav);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label={`${s.siteName} home`} className="shrink-0 flex items-center py-1">
          <Logo name={s.siteName} logoUrl={s.logoUrl} className="h-12 sm:h-14 w-auto object-contain" />
        </Link>
        <nav aria-label="Main Navigation" className="hidden md:block">
          <ul className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="rounded-lg px-3.5 py-2 text-[0.95rem] font-semibold text-ink-2 hover:bg-surface hover:text-ink transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/blog" className="rounded-lg px-3.5 py-2 text-[0.95rem] font-semibold text-ink-2 hover:bg-surface hover:text-ink transition-colors">
                Articles
              </Link>
            </li>
            {nav.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/category/${c.slug}`}
                  className="rounded-lg px-3.5 py-2 text-[0.95rem] font-semibold text-ink-2 hover:bg-surface hover:text-brand transition-colors"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Link href="/search" aria-label="Search articles" className="grid h-10 w-10 place-items-center rounded-full text-ink-2 hover:bg-surface hover:text-ink transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </Link>
          <Link
            href="/admin"
            className="hidden sm:inline-flex h-10 items-center rounded-full border border-line bg-surface/60 px-4 text-xs font-bold text-ink hover:bg-surface transition-colors"
          >
            Admin Panel
          </Link>
          <Link
            href="#newsletter"
            className="inline-flex h-10 items-center rounded-full bg-brand px-5 text-xs font-bold text-white hover:opacity-95 shadow-sm transition-opacity"
          >
            Subscribe
          </Link>
          <MobileMenu categories={nav.map((c) => ({ name: c.name, slug: c.slug, color: c.color }))} />
        </div>
      </div>
    </header>
  );
}
