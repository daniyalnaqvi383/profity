import Link from "next/link";

export default function NotFoundContent() {
  return (
    <div className="flex flex-1 items-center">
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-7xl font-extrabold tracking-[-0.04em] text-brand">404</p>
        <h1 className="mt-4 text-3xl font-bold">We couldn&rsquo;t find that page</h1>
        <p className="mt-3 font-serif text-lg text-ink-2">
          It may have moved or the link may be mistyped. Search our articles or head back to the homepage.
        </p>
        <form action="/search" role="search" className="mx-auto mt-8 flex max-w-md gap-3">
          <label htmlFor="nf-q" className="sr-only">Search articles</label>
          <input id="nf-q" name="q" type="search" placeholder="Search articles" className="h-12 flex-1 rounded-full border border-line px-5 focus:border-ink focus:outline-none" />
          <button className="h-12 rounded-full bg-ink px-6 font-semibold text-white hover:bg-brand">Search</button>
        </form>
        <Link href="/" className="mt-6 inline-block font-semibold text-brand hover:underline underline-offset-4">Go to the homepage</Link>
      </div>
    </div>
  );
}
