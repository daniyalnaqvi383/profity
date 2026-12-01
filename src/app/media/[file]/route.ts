import { queryOne } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const row = await queryOne<{ data: ArrayBuffer; mime: string }>("SELECT data, mime FROM media WHERE filename = ?", [file]);
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row.data), {
    headers: {
      "Content-Type": row.mime,
      // Filenames are unique per upload, so the file never changes.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
