import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { currentUser } from "@/lib/backend/auth";
import { bad, errorResponse, originOkay } from "@/lib/backend/http";

export const runtime = "nodejs";
const imageDir = join(process.cwd(), "data", "product-images");
const maxSize = 5 * 1024 * 1024;
export async function POST(request: NextRequest) {
  if (!originOkay(request)) return bad("Origin tidak diizinkan", 403);
  try {
    if (!await currentUser()) return bad("Silakan masuk", 401);
  } catch (error) {
    return errorResponse(error);
  }
  const length = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length < 1) return bad("Ukuran unggahan tidak diketahui", 411);
  if (length > maxSize + 16384) return bad("Foto maksimal 5 MB", 413);
  const form = await request.formData();
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0 || file.size > maxSize) return bad("Foto maksimal 5 MB", 400);
  const bytes = Buffer.from(await file.arrayBuffer());
  const jpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const webp = bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  const ext = jpeg ? "jpg" : png ? "png" : webp ? "webp" : null;
  if (!ext) return bad("Gunakan foto JPG, PNG, atau WebP", 415);
  await mkdir(imageDir, { recursive: true, mode: 0o700 });
  const filename = `${randomUUID()}.${ext}`;
  await writeFile(join(imageDir, filename), bytes, { flag: "wx", mode: 0o600 });
  return NextResponse.json({ url: `/api/product-image/${filename}` }, { headers: { "Cache-Control": "no-store" } });
}
