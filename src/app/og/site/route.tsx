import { getSettings } from "@/lib/data";
import { ogCard } from "@/lib/og";

export async function GET() {
  const s = await getSettings();
  return ogCard({ title: s.homeHeroTitle, kicker: s.tagline, siteName: s.siteName, color: "#f4b942" });
}
