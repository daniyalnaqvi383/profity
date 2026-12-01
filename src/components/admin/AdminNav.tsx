"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
  {
    label: "Content",
    items: [
      { href: "/admin", label: "Dashboard", exact: true } as { href: string; label: string; exact?: boolean },
      { href: "/admin/posts", label: "Posts" },
      { href: "/admin/pages", label: "Pages" },
      { href: "/admin/media", label: "Media" },
    ],
  },
  {
    label: "Organise",
    items: [
      { href: "/admin/categories", label: "Categories" },
      { href: "/admin/tags", label: "Tags" },
      { href: "/admin/authors", label: "Authors" },
    ],
  },
  {
    label: "Grow",
    items: [
      { href: "/admin/seo", label: "SEO audit", exact: true },
      { href: "/admin/seo/bulk", label: "Bulk SEO editor" },
      { href: "/admin/redirects", label: "Redirects" },
      { href: "/admin/subscribers", label: "Subscribers" },
      { href: "/admin/settings", label: "Settings" },
    ],
  },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="overflow-x-auto px-3 pb-3 lg:pb-0">
      <div className="flex gap-1 lg:block lg:space-y-6">
        {groups.map((g) => (
          <div key={g.label} className="flex gap-1 lg:block">
            <p className="hidden px-2 pb-1.5 text-xs font-semibold text-white/40 lg:block">{g.label}</p>
            {g.items.map((it) => {
              const active = it.exact ? path === it.href : path.startsWith(it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  className={`block whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                    active ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/6 hover:text-white"
                  }`}
                >
                  {it.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
