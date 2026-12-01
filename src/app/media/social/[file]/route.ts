import sharp from "sharp";
import { queryOne } from "@/lib/db";

// 1200×630 JPEG version of an uploaded image for Open Graph / Twitter cards.
// JPEG is used because some social and chat apps still fail to preview WebP.
export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const base = file.replace(/\.jpe?g$/i, "");
  const row = await queryOne<{ data: ArrayBuffer }>("SELECT data FROM media WHERE filename = ?", [`${base}.webp`]);
  if (!row) return new Response("Not found", { status: 404 });
  const out = await sharp(Buffer.from(row.data))
    .resize(1200, 630, { fit: "cover", position: "attention" })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(out), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
