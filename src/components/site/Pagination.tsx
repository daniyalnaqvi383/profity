import Link from "next/link";

/** basePath "/blog" -> page 1 is /blog, page n is /blog/page/n */
export default function Pagination({ basePath, page, totalPages }: { basePath: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const href = (n: number) => (n <= 1 ? basePath : `${basePath}/page/${n}`);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1,
  );
  return (
    <nav aria-label="Pagination" className="mt-16 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className="h-10 rounded-full border border-line px-4 leading-10 font-medium hover:border-ink">
          Previous
        </Link>
      ) : null}
      {pages.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - pages[i - 1] > 1 ? <span className="text-ink-3">…</span> : null}
          <Link
            href={href(n)}
            aria-current={n === page ? "page" : undefined}
            className={`grid h-10 min-w-10 place-items-center rounded-full px-3 font-medium ${n === page ? "bg-ink text-white" : "hover:bg-surface"}`}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < totalPages ? (
        <Link href={href(page + 1)} rel="next" className="h-10 rounded-full border border-line px-4 leading-10 font-medium hover:border-ink">
          Next
        </Link>
      ) : null}
    </nav>
  );
}
