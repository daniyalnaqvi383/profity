import { getIndexNowKey } from "@/lib/indexnow";

export const dynamic = "force-dynamic";

// Proves ownership of the site to IndexNow (Bing, Yandex, Seznam, Naver).
export async function GET() {
  return new Response(await getIndexNowKey(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
