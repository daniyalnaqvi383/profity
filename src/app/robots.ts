import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/data";

export const revalidate = 600;

// Crawlers that collect pages to train AI models. Blocking them does not affect Google or Bing rankings.
const AI_TRAINING_BOTS = ["GPTBot", "CCBot", "Google-Extended", "anthropic-ai", "ClaudeBot", "Bytespider", "Applebot-Extended", "meta-externalagent", "Amazonbot"];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSettings();
  if (s.noindexSite === "1") {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  const disallow = ["/admin", "/api/", "/search"];
  // Extra "Disallow:" paths from Settings, one per line.
  for (const line of s.robotsExtra.split("\n")) {
    const path = line.replace(/^disallow:\s*/i, "").trim();
    if (path.startsWith("/") && !disallow.includes(path)) disallow.push(path);
  }
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      ...(s.blockAiBots === "1" ? [{ userAgent: AI_TRAINING_BOTS, disallow: "/" }] : []),
    ],
    sitemap: `${s.siteUrl}/sitemap.xml`,
  };
}
