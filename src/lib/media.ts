import sharp from "sharp";
import { slugify } from "./utils";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

/**
 * Converts any uploaded image to an optimised WebP (max 1920px wide) with an
 * SEO-friendly filename derived from the original name.
 */
export async function processImage(input: Buffer, originalName: string, mime: string) {
  if (!ALLOWED.includes(mime)) throw new Error("Upload a JPG, PNG, WebP, GIF or AVIF image.");
  if (input.byteLength > MAX_UPLOAD_BYTES) throw new Error("Images must be 8 MB or smaller.");
  const img = sharp(input, { animated: false }).rotate();
  const out = await img.resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  const base = slugify(originalName.replace(/\.[a-z0-9]+$/i, "")) || "image";
  const filename = `${base}-${Date.now().toString(36)}.webp`;
  return {
    filename,
    mime: "image/webp",
    data: out.data,
    width: out.info.width,
    height: out.info.height,
    size: out.data.byteLength,
  };
}
