"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";

export default function MobileMenu({ categories }: { categories: { name: string; slug: string; color: string }[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Close the menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && typeof document !== "undefined" ? createPortal(
        <nav id="mobile-nav" aria-label="Mobile" className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto border-t border-line bg-paper px-4 py-6 md:hidden">
          <ul className="divide-y divide-line border-y border-line">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="flex items-center gap-3 py-4 text-lg font-semibold">
                  <span className="h-4 w-1.5 rounded-full" style={{ background: c.color }} aria-hidden="true" />
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/blog" className="block py-4 text-lg font-semibold">All articles</Link>
            </li>
          </ul>
          <Link href="#newsletter" onClick={() => setOpen(false)} className="mt-6 flex h-12 items-center justify-center rounded-full bg-ink font-semibold text-white">
            Subscribe
          </Link>
        </nav>,
        document.body,
      ) : null}
    </div>
  );
}
