# Insight Hub: SEO-first blog with admin panel

A professional blog built with Next.js 16, React 19, Tailwind CSS v4 and SQLite (libSQL).
Everything (posts, titles, tags, categories, SEO fields, images, redirects, site settings) is managed from the admin panel at `/admin`.

## Quick start

```bash
npm install
cp .env.example .env.local     # then edit the values
npm run dev                    # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

The first run creates `data/blog.db` and loads 9 sample posts, 4 categories, 3 authors and About/Contact/Privacy pages.
Delete or rewrite them from the admin panel. To start over: `npm run setup -- --reset`.

In development, if `ADMIN_EMAIL`/`ADMIN_PASSWORD` are not set, you can sign in with `admin@example.com` / `admin12345`.
In production these variables and `SESSION_SECRET` are **required**.

## Admin panel

| Section | What you manage |
| --- | --- |
| Dashboard | Post counts, average SEO score, SEO problems, launch checklist |
| Posts | Rich-text editor (headings, links, lists, quotes, code, images, HTML mode), slug, excerpt, featured image + alt, category, tags, author, publish/schedule date, featured flag |
| Post SEO panel | Focus keyword, SEO title, meta description (with live length meters), Google preview (desktop/mobile), canonical URL, noindex, social title/description/image with preview, and a live **SEO score** with ~25 checks |
| Pages | About, Contact, Privacy etc. with their own SEO fields |
| Categories / Tags / Authors | Names, URLs, descriptions, colours, SEO titles and descriptions, author bios and social links |
| Media | Uploads converted to WebP, resized, SEO-friendly filenames, editable alt text |
| SEO audit | Posts missing meta descriptions, keywords or images, thin content, duplicate keywords, noindex |
| Redirects | 301/302 manager with hit counts. Changing any slug creates a 301 automatically |
| Subscribers | Newsletter sign-ups with CSV export |
| Settings | Site name, tagline, URL, logo, social profiles, Search Console + Bing verification, GA4, homepage copy, "discourage indexing" switch |

## SEO features built in

- Unique `<title>`, meta description and canonical on every page; one H1 per page; semantic HTML
- Open Graph + Twitter cards, with auto-generated 1200×630 title cards (`/og/post/[slug]`) when a post has no image
- JSON-LD: `BlogPosting`, `Person` (author), `Organization`, `WebSite` + sitelinks search box, `BreadcrumbList`, `CollectionPage`, `ProfilePage`
- `sitemap.xml` (with image entries and last-modified dates), `robots.txt`, `feed.xml` (RSS), `llms.txt`, `ads.txt`, IndexNow key file
- Automatic `noindex` for search results, empty categories and tag pages with fewer than 2 posts
- Automatic 301 redirects on slug changes; old-URL lookups for posts, pages, categories, tags and authors
- Static generation + incremental revalidation: pages are pre-rendered and refresh instantly when you save in the admin
- Core Web Vitals: optimised images (AVIF/WebP via `next/image`), self-hosted fonts, minimal client JavaScript
- Table of contents with jump links, breadcrumbs, related posts, previous/next links, author boxes (E-E-A-T)
- Security headers and `X-Robots-Tag: noindex` on the admin

## What is new in version 2

**In the post editor**
- **FAQs** per post: shown as an accordion at the end of the article with `FAQPage` structured data
- **Key takeaways** summary box at the top of the article (also used as the schema `abstract`)
- **Related keywords** next to the focus keyword, each checked against the content
- **Tags** panel with one-click suggestions from your existing tags; tags now have their own SEO title and meta description
- **Internal link suggestions**: open the link box, type a word, pick one of your posts
- **Link options**: `nofollow` and `sponsored` for outbound links
- **Tables**, and alt-text editing for any image already in the article
- **Structured data type** per post (BlogPosting, Article, NewsArticle, TechArticle), page-level `nofollow`
- **Minor edit** checkbox so typo fixes do not change the public "Updated" date
- About 35 live checks: unique title and description, heading order, vague link text, featured-image width, reading ease, long sentences, snippet-friendly lists/tables, FAQs, takeaways. Thin or keyword-stuffed posts are capped so they can never score green.

**Across the site**
- Social share images are served as 1200 × 630 **JPEG** (works in WhatsApp, LinkedIn, Facebook, X)
- Images inside articles get `width`/`height` and a responsive `srcset` (no layout shift, smaller downloads on phones)
- **IndexNow**: Bing and Yandex are pinged on every publish/update; a button in SEO audit submits every URL
- RSS feed carries the full article; 404 pages keep the site header and footer
- Richer schema: image dimensions, `about` topics, author `knowsAbout`/`worksFor`, organisation contact point

**New admin screens and settings**
- **Bulk SEO editor**: edit SEO titles, meta descriptions and focus keywords for all posts on one screen
- **SEO audit** now finds orphan posts, posts with no internal links, broken internal links, duplicate titles and duplicate descriptions
- Settings: content language, favicon, Google Tag Manager, Yandex and Pinterest verification, extra robots.txt rules, a switch to block AI training crawlers, `ads.txt` content, contact email

**Upgrading from version 1:** copy your `data/` folder and `.env.local` into this project. Missing database columns are added automatically on the first start; your posts are kept. Then open SEO audit and press "Recalculate all scores".

## Deploying

**VPS / Node host (Hostinger VPS, DigitalOcean, Railway with a volume…)**

```bash
npm ci
npm run build
npm start           # runs on port 3000; put Nginx or similar in front with HTTPS
```

Keep the `data/` folder on persistent storage and back it up — it holds your posts and images.

**Vercel / serverless:** the filesystem is temporary, so use a [Turso](https://turso.tech) database (free tier).
Set `DATABASE_URL=libsql://…` and `DATABASE_AUTH_TOKEN` plus the other variables from `.env.example` in the Vercel project settings.
The schema and sample content are created on the first build.

## After launch

1. In **Settings**, set the site URL, logo and social profiles, and turn off "discourage indexing" if it is on.
2. Verify the site in Google Search Console and Bing Webmaster Tools (paste the codes in Settings).
3. Submit `https://your-domain/sitemap.xml` in both.
4. Aim for a green SEO score (80+) on every post before publishing.

## Project structure

```
src/app/(site)/        public pages (home, blog, post, category, tag, author, search, static pages)
src/app/admin/         admin panel (login, dashboard, editors, settings)
src/app/sitemap.ts, robots.ts, feed.xml, llms.txt, og/   technical SEO routes
src/lib/               database, data access, SEO helpers, SEO analyzer, auth
scripts/setup.ts       creates tables and seeds sample content
```
