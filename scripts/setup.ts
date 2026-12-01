// Creates the database schema and, on an empty database, loads sample content.
// Runs automatically before `npm run dev` and `npm run build`. Safe to run repeatedly.
//   npm run setup            -> create tables, seed if empty
//   npm run setup -- --reset -> delete local DB and reseed (local file DBs only)

import { createClient } from "@libsql/client";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_SETTINGS, migrate } from "../src/lib/schema";
import { analyzeSeo } from "../src/lib/seo-analyzer";
import { stripHtml, countWords, readingTime } from "../src/lib/utils";
import { seedAuthors, seedAuthorExpertise, seedCategories, seedExtras, seedPosts, seedPages } from "./seed-content";

// Load .env / .env.local for this standalone script.
for (const f of [".env", ".env.local"]) {
  const p = path.join(process.cwd(), f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const url = process.env.DATABASE_URL || "file:./data/blog.db";
const reset = process.argv.includes("--reset");

if (url.startsWith("file:")) {
  const file = url.replace(/^file:/, "");
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  if (reset && fs.existsSync(file)) {
    fs.rmSync(file);
    console.log("Deleted", file);
  }
}

const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });

function mix(hex: string, target: string, amount: number) {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const a = h(hex);
  const b = h(target);
  return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, "0")).join("");
}

function coverSvg(color: string, seed: number) {
  const light = mix(color, "#ffffff", 0.55);
  const pale = mix(color, "#ffffff", 0.82);
  const dark = mix(color, "#000000", 0.35);
  const r = (n: number) => ((Math.sin(seed * 9301 + n * 49297) + 1) / 2);
  const cx = 900 + r(1) * 500;
  const cy = 200 + r(2) * 500;
  const rad = 260 + r(3) * 180;
  const stripes = Array.from({ length: 7 }, (_, i) =>
    `<rect x="${120 + i * 46}" y="${420 + r(4) * 120}" width="22" height="${280 + r(i + 5) * 120}" rx="11" fill="${i % 2 ? pale : "#ffffff"}" opacity="${0.55 + (i % 3) * 0.15}"/>`,
  ).join("");
  const dots = Array.from({ length: 36 }, (_, i) => {
    const x = 1180 + (i % 6) * 48;
    const y = 560 + Math.floor(i / 6) * 48;
    return `<circle cx="${x}" cy="${y}" r="7" fill="${dark}" opacity="0.55"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <rect width="1600" height="900" fill="${color}"/>
  <circle cx="${cx}" cy="${cy}" r="${rad}" fill="${light}"/>
  <circle cx="${cx}" cy="${cy}" r="${rad * 0.55}" fill="none" stroke="${dark}" stroke-width="18" opacity="0.6"/>
  <path d="M0 900 L0 ${520 + r(7) * 120} A ${420 + r(8) * 100} ${420 + r(8) * 100} 0 0 1 ${420 + r(8) * 100} 900 Z" fill="${dark}" opacity="0.85"/>
  <rect x="${160 + r(9) * 200}" y="110" width="${380 + r(10) * 120}" height="140" rx="70" fill="#ffffff" opacity="0.9"/>
  <rect x="${210 + r(9) * 200}" y="160" width="${200 + r(11) * 80}" height="40" rx="20" fill="${color}"/>
  ${stripes}
  ${dots}
</svg>`;
}

function avatarSvg(name: string, color: string) {
  const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <rect width="400" height="400" fill="${mix(color, "#ffffff", 0.75)}"/>
  <circle cx="200" cy="420" r="190" fill="${color}"/>
  <circle cx="200" cy="165" r="85" fill="${mix(color, "#000000", 0.2)}"/>
  <text x="200" y="192" font-family="Arial, Helvetica, sans-serif" font-size="78" font-weight="700" fill="#ffffff" text-anchor="middle">${initials}</text>
</svg>`;
}

async function storeImage(svg: string, filename: string, alt: string, width: number) {
  const out = await sharp(Buffer.from(svg)).resize({ width }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  await db.execute({
    sql: `INSERT OR REPLACE INTO media (filename, mime, size, width, height, alt, data) VALUES (?,?,?,?,?,?,?)`,
    args: [filename, "image/webp", out.data.byteLength, out.info.width, out.info.height, alt, out.data],
  });
  return `/media/${filename}`;
}

async function main() {
  await migrate(db);

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.execute({ sql: "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", args: [key, value] });
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    await db.execute({ sql: "UPDATE settings SET value = ? WHERE key = 'siteUrl'", args: [process.env.NEXT_PUBLIC_SITE_URL] });
  }

  const count = await db.execute("SELECT COUNT(*) AS n FROM posts");
  const authorCount = await db.execute("SELECT COUNT(*) AS n FROM authors");
  if (Number(count.rows[0].n) > 0 || Number(authorCount.rows[0].n) > 0) {
    console.log("✓ Database ready (existing content kept).");
    return;
  }

  // Ensure default Admin author and base pages exist without dummy posts
  await db.execute({
    sql: "INSERT OR IGNORE INTO authors (id, name, slug, job_title, bio) VALUES (1, 'Admin', 'admin', 'Editor', 'Blog Administrator')",
    args: [],
  });

  for (const pg of seedPages) {
    await db.execute({
      sql: "INSERT OR IGNORE INTO pages (title, slug, content, meta_title, meta_description) VALUES (?,?,?,?,?)",
      args: [pg.title, pg.slug, pg.content.trim(), pg.meta_title, pg.meta_description],
    });
  }

  const shouldSeed = process.argv.includes("--seed");
  if (!shouldSeed) {
    console.log("✓ Database initialized with clean slate (no dummy posts/categories).");
    return;
  }

  console.log("Seeding sample content…");
  const authorIds: Record<string, number> = {};
  for (const a of seedAuthors) {
    const avatar = await storeImage(avatarSvg(a.name, a.color), `${a.slug}.webp`, a.name, 400);
    const res = await db.execute({
      sql: `INSERT INTO authors (name, slug, job_title, bio, avatar, twitter, linkedin, expertise) VALUES (?,?,?,?,?,?,?,?)`,
      args: [a.name, a.slug, a.job_title, a.bio, avatar, a.twitter, a.linkedin, seedAuthorExpertise[a.slug] ?? ""],
    });
    authorIds[a.slug] = Number(res.lastInsertRowid);
  }

  const catIds: Record<string, { id: number; color: string }> = {};
  for (const [i, c] of seedCategories.entries()) {
    const res = await db.execute({
      sql: `INSERT INTO categories (name, slug, description, color, meta_title, meta_description, sort_order) VALUES (?,?,?,?,?,?,?)`,
      args: [c.name, c.slug, c.description, c.color, c.meta_title, c.meta_description, i],
    });
    catIds[c.slug] = { id: Number(res.lastInsertRowid), color: c.color };
  }

  const tagIds: Record<string, number> = {};
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  for (const [i, p] of seedPosts.entries()) {
    const cat = catIds[p.category];
    const image = await storeImage(coverSvg(cat.color, i + 1), `${p.slug}.webp`, p.image_alt, 1600);
    const published = new Date(Date.now() - p.daysAgo * 86400000 - 3600000).toISOString();
    const extra = seedExtras[p.slug] ?? { secondary: "", takeaways: [], faqs: [] };
    const takeaways = extra.takeaways.join("\n");
    const words = countWords([stripHtml(p.content), ...extra.faqs.map((f) => `${f.q} ${f.a}`), takeaways].join(" "));
    const seo = analyzeSeo({
      title: p.title,
      metaTitle: p.meta_title,
      metaDescription: p.meta_description,
      slug: p.slug,
      focusKeyword: p.focus_keyword,
      content: p.content,
      excerpt: p.excerpt,
      featuredImage: image,
      featuredImageAlt: p.image_alt,
      featuredImageWidth: 1600,
      siteUrl: DEFAULT_SETTINGS.siteUrl,
      secondaryKeywords: extra.secondary.split(",").map((k) => k.trim()).filter(Boolean),
      faqs: extra.faqs,
      keyTakeaways: takeaways,
      otherKeywords: seedPosts.filter((x) => x.slug !== p.slug).map((x) => x.focus_keyword),
      otherTitles: seedPosts.filter((x) => x.slug !== p.slug).map((x) => x.meta_title),
      otherDescriptions: seedPosts.filter((x) => x.slug !== p.slug).map((x) => x.meta_description),
    });
    const res = await db.execute({
      sql: `INSERT INTO posts (title, slug, excerpt, content, featured_image, featured_image_alt, category_id, author_id,
              status, is_featured, published_at, created_at, updated_at, meta_title, meta_description, focus_keyword,
              word_count, reading_time, seo_score, faqs, key_takeaways, secondary_keywords)
            VALUES (?,?,?,?,?,?,?,?, 'published', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        p.title, p.slug, p.excerpt, p.content.trim(), image, p.image_alt, cat.id, authorIds[p.author],
        p.featured ? 1 : 0, published, published, published, p.meta_title, p.meta_description, p.focus_keyword,
        words, readingTime(words), seo.score, JSON.stringify(extra.faqs), takeaways, extra.secondary,
      ],
    });
    const postId = Number(res.lastInsertRowid);
    for (const t of p.tags) {
      if (!tagIds[t]) {
        const tr = await db.execute({ sql: "INSERT INTO tags (name, slug) VALUES (?, ?)", args: [t, slug(t)] });
        tagIds[t] = Number(tr.lastInsertRowid);
      }
      await db.execute({ sql: "INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)", args: [postId, tagIds[t]] });
    }
  }

  for (const pg of seedPages) {
    await db.execute({
      sql: `INSERT INTO pages (title, slug, content, meta_title, meta_description) VALUES (?,?,?,?,?)`,
      args: [pg.title, pg.slug, pg.content.trim(), pg.meta_title, pg.meta_description],
    });
  }

  // The original starter post URL now points to its replacement (shows the redirect manager in action).
  await db.execute({
    sql: "INSERT OR IGNORE INTO redirects (source, destination, status_code) VALUES (?, ?, 301)",
    args: ["/blog/welcome-to-our-blog", "/blog/nextjs-seo"],
  });

  console.log(`✓ Seeded ${seedPosts.length} posts, ${seedCategories.length} categories, ${seedAuthors.length} authors, ${seedPages.length} pages.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
