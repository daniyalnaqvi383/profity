// Database schema. Shared by the app and the setup/seed script.
// Plain SQL so it runs on local SQLite files and on Turso (libSQL) unchanged.

export const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    job_title TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    avatar TEXT NOT NULL DEFAULT '',
    website TEXT NOT NULL DEFAULT '',
    twitter TEXT NOT NULL DEFAULT '',
    linkedin TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL DEFAULT '#1F6F6B',
    meta_title TEXT NOT NULL DEFAULT '',
    meta_description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    show_in_nav INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    excerpt TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL DEFAULT '',
    featured_image TEXT NOT NULL DEFAULT '',
    featured_image_alt TEXT NOT NULL DEFAULT '',
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    author_id INTEGER REFERENCES authors(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    is_featured INTEGER NOT NULL DEFAULT 0,
    published_at TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    meta_title TEXT NOT NULL DEFAULT '',
    meta_description TEXT NOT NULL DEFAULT '',
    focus_keyword TEXT NOT NULL DEFAULT '',
    canonical_url TEXT NOT NULL DEFAULT '',
    noindex INTEGER NOT NULL DEFAULT 0,
    og_title TEXT NOT NULL DEFAULT '',
    og_description TEXT NOT NULL DEFAULT '',
    og_image TEXT NOT NULL DEFAULT '',
    word_count INTEGER NOT NULL DEFAULT 0,
    reading_time INTEGER NOT NULL DEFAULT 1,
    seo_score INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_posts_status_pub ON posts(status, published_at)`,
  `CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category_id)`,
  `CREATE TABLE IF NOT EXISTS post_tags (
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, tag_id)
  )`,
  `CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    content TEXT NOT NULL DEFAULT '',
    meta_title TEXT NOT NULL DEFAULT '',
    meta_description TEXT NOT NULL DEFAULT '',
    noindex INTEGER NOT NULL DEFAULT 0,
    show_in_footer INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'published',
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE TABLE IF NOT EXISTS media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL UNIQUE,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    width INTEGER NOT NULL DEFAULT 0,
    height INTEGER NOT NULL DEFAULT 0,
    alt TEXT NOT NULL DEFAULT '',
    data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE TABLE IF NOT EXISTS redirects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL UNIQUE,
    destination TEXT NOT NULL,
    status_code INTEGER NOT NULL DEFAULT 301,
    hits INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
];

// Columns added after the first release. Applied to existing databases on start-up.
export const MIGRATIONS: { table: string; column: string; ddl: string }[] = [
  { table: "posts", column: "faqs", ddl: "ALTER TABLE posts ADD COLUMN faqs TEXT NOT NULL DEFAULT '[]'" },
  { table: "posts", column: "key_takeaways", ddl: "ALTER TABLE posts ADD COLUMN key_takeaways TEXT NOT NULL DEFAULT ''" },
  { table: "posts", column: "schema_type", ddl: "ALTER TABLE posts ADD COLUMN schema_type TEXT NOT NULL DEFAULT 'BlogPosting'" },
  { table: "posts", column: "secondary_keywords", ddl: "ALTER TABLE posts ADD COLUMN secondary_keywords TEXT NOT NULL DEFAULT ''" },
  { table: "posts", column: "nofollow", ddl: "ALTER TABLE posts ADD COLUMN nofollow INTEGER NOT NULL DEFAULT 0" },
  { table: "tags", column: "meta_title", ddl: "ALTER TABLE tags ADD COLUMN meta_title TEXT NOT NULL DEFAULT ''" },
  { table: "tags", column: "meta_description", ddl: "ALTER TABLE tags ADD COLUMN meta_description TEXT NOT NULL DEFAULT ''" },
  { table: "authors", column: "expertise", ddl: "ALTER TABLE authors ADD COLUMN expertise TEXT NOT NULL DEFAULT ''" },
];

interface SqlRunner {
  execute(stmt: string): Promise<{ rows: ArrayLike<unknown> }>;
}

/** Creates tables and adds any missing columns. Safe to run on every start. */
export async function migrate(client: SqlRunner & { batch(stmts: string[], mode: "write"): Promise<unknown> }) {
  await client.execute("PRAGMA foreign_keys = ON").catch(() => {});
  await client.batch(SCHEMA, "write");
  const cols = new Map<string, Set<string>>();
  for (const m of MIGRATIONS) {
    if (!cols.has(m.table)) {
      const info = await client.execute(`PRAGMA table_info(${m.table})`);
      cols.set(m.table, new Set(Array.from(info.rows).map((r) => String((r as { name: string }).name))));
    }
    if (!cols.get(m.table)!.has(m.column)) await client.execute(m.ddl);
  }
}

export const DEFAULT_SETTINGS = {
  siteName: "Monetizo Blog",
  tagline: "Learn • Work • Earn",
  siteDescription:
    "Monetizo Blog publishes practical, research-backed guides on marketing, business growth and monetization.",
  siteUrl: "http://localhost:3000",
  titleSeparator: "|",
  defaultOgImage: "/logo.png",
  logoUrl: "/logo.png",
  organizationName: "Monetizo Blog",
  organizationLogo: "/logo.png",
  twitterHandle: "",
  facebookUrl: "",
  linkedinUrl: "",
  instagramUrl: "",
  youtubeUrl: "",
  googleVerification: "",
  bingVerification: "",
  googleAnalyticsId: "",
  postsPerPage: "9",
  homeHeroTitle: "Ideas that help you grow",
  homeHeroText:
    "Guides, playbooks and research on marketing, sales, business and technology, written by practitioners.",
  newsletterTitle: "Get the best articles in your inbox",
  newsletterText: "One email a week with our newest guides. No spam, unsubscribe any time.",
  footerText: "Practical ideas on marketing, business and technology.",
  indexNowKey: "",
  noindexSite: "0",
  language: "en-US",
  faviconUrl: "",
  contactEmail: "",
  gtmId: "",
  yandexVerification: "",
  pinterestVerification: "",
  adsTxt: "",
  robotsExtra: "",
  blockAiBots: "0",
};

export type SiteSettings = typeof DEFAULT_SETTINGS;
