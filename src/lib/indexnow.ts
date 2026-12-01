import "server-only";
import { randomBytes } from "node:crypto";
import { queryOne, run } from "./db";

export async function getIndexNowKey(): Promise<string> {
  const row = await queryOne<{ value: string }>(`SELECT value FROM settings WHERE key = 'indexNowKey'`);
  if (row?.value) return String(row.value);
  const key = randomBytes(16).toString("hex");
  await run(`INSERT INTO settings (key, value) VALUES ('indexNowKey', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [key]);
  return key;
}

/**
 * Tells Bing, Yandex and other IndexNow search engines that URLs changed, so they
 * are crawled within minutes instead of days. Google does not use IndexNow; it
 * picks changes up from the sitemap. Never throws: indexing pings must not block saving.
 */
export async function pingIndexNow(siteUrl: string, paths: string[]): Promise<"sent" | "skipped" | "failed"> {
  try {
    const host = new URL(siteUrl).host;
    if (/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(host) || process.env.NODE_ENV !== "production") return "skipped";
    const key = await getIndexNowKey();
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${siteUrl}/indexnow-key.txt`,
        urlList: Array.from(new Set(paths)).map((p) => siteUrl + p),
      }),
      signal: AbortSignal.timeout(4000),
    });
    return res.ok || res.status === 202 ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
