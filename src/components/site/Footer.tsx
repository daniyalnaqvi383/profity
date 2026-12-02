import Link from "next/link";
import { getCategories, getFooterPages, getSettings } from "@/lib/data";
import { Logo } from "./Header";

export default async function Footer() {
  const [s, categories, pages] = await Promise.all([getSettings(), getCategories(), getFooterPages()]);
  const social = [
    { label: "X (Twitter)", href: s.twitterHandle ? `https://x.com/${s.twitterHandle.replace(/^@/, "")}` : "" },
    { label: "LinkedIn", href: s.linkedinUrl },
    { label: "Facebook", href: s.facebookUrl },
    { label: "Instagram", href: s.instagramUrl },
    { label: "YouTube", href: s.youtubeUrl },
  ].filter((x) => x.href);

  return (
    <footer className="mt-auto bg-ink text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" aria-label={`${s.siteName} home`}>
            <Logo name={s.siteName} logoUrl={s.logoUrl || "/brand-logo.png?v=3"} light className="h-12 sm:h-14 w-auto object-contain" />
          </Link>
          <p className="mt-4 max-w-xs text-[0.95rem] leading-relaxed">{s.footerText}</p>
        </div>
        <nav aria-label="Topics">
          <h2 className="text-sm font-semibold text-white">Topics</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="hover:text-white hover:underline underline-offset-4">{c.name}</Link>
              </li>
            ))}
            <li>
              <Link href="/blog" className="hover:text-white hover:underline underline-offset-4">All articles</Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className="text-sm font-semibold text-white">Company</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            {pages.map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.slug}`} className="hover:text-white hover:underline underline-offset-4">{p.title}</Link>
              </li>
            ))}
            <li>
              <a href="/feed.xml" className="hover:text-white hover:underline underline-offset-4">RSS feed</a>
            </li>
            <li>
              <a href="/sitemap.xml" className="hover:text-white hover:underline underline-offset-4">Sitemap</a>
            </li>
          </ul>
        </nav>
        {social.length ? (
          <nav aria-label="Social media">
            <h2 className="text-sm font-semibold text-white">Follow us</h2>
            <ul className="mt-4 space-y-2.5 text-[0.95rem]">
              {social.map((x) => (
                <li key={x.label}>
                  <a href={x.href} rel="noopener me" target="_blank" className="hover:text-white hover:underline underline-offset-4">{x.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {s.organizationName || s.siteName}. All rights reserved.</p>
          <p>{s.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
