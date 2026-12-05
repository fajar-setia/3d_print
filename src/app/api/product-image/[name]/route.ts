import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { currentUser } from "@/lib/backend/auth";
import { bad, errorResponse } from "@/lib/backend/http";

export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  try {
    if (!await currentUser()) return bad("Silakan masuk", 401);
  } catch (error) {
    return errorResponse(error);
  }
  const { name } = await params;
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(name)) return bad("Foto tidak ditemukan", 404);
  try {
    const file = await readFile(join(process.cwd(), "data", "product-images", name));
    const type = name.endsWith(".jpg") ? "image/jpeg" : name.endsWith(".png") ? "image/png" : "image/webp";
    return new NextResponse(file, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" } });
  } catch { return bad("Foto tidak ditemukan", 404); }
}
