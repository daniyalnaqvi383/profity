import { getSession } from "@/lib/auth";
import { run } from "@/lib/db";
import { processImage } from "@/lib/media";

export async function POST(req: Request) {
  if (!(await getSession())) return Response.json({ error: "Sign in again to upload." }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  const alt = String(form.get("alt") ?? "").trim();
  if (!(file instanceof File)) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  try {
    const img = await processImage(Buffer.from(await file.arrayBuffer()), file.name, file.type);
    await run(`INSERT INTO media (filename, mime, size, width, height, alt, data) VALUES (?,?,?,?,?,?,?)`, [
      img.filename, img.mime, img.size, img.width, img.height, alt, img.data,
    ]);
    return Response.json({ url: `/media/${img.filename}`, filename: img.filename, width: img.width, height: img.height, alt });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 400 });
  }
}
