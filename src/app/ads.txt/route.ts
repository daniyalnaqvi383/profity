import { getSettings } from "@/lib/data";

export const revalidate = 600;

// ads.txt for AdSense and other ad networks. Content is managed in Admin → Settings.
export async function GET() {
  const s = await getSettings();
  if (!s.adsTxt.trim()) return new Response("Not found", { status: 404 });
  return new Response(s.adsTxt.trim() + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
