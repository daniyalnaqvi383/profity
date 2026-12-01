import Link from "next/link";

export default function Breadcrumbs({ items }: { items: { name: string; path?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="m9 6 6 6-6 6" />
              </svg>
            ) : null}
            {it.path && i < items.length - 1 ? (
              <Link href={it.path} className="hover:text-ink hover:underline underline-offset-4">{it.name}</Link>
            ) : (
              <span aria-current="page" className="text-ink-2 line-clamp-1">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
