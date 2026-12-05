import type { NextRequest } from "next/server";
import { safeInteger, transaction } from "./db";
import { bad, body, id, result, str } from "./http";

export async function handleMaterialStock(request: NextRequest, sub: string | undefined, method: string) {
  const materialId = BigInt(id(sub));
  if (method === "GET") {
    const material = await transaction(client => client.material.findUnique({
      where: { id: materialId },
      select: {
        stock_grams: true,
        movements: {
          orderBy: { id: 'desc' },
          take: 50,
          select: { id: true, delta_grams: true, balance_grams: true, notes: true, created_at: true },
        },
      },
    }), 'snapshot');
    return material ? result(material) : bad("Filament tidak ditemukan", 404);
  }

  if (method !== "POST") return bad("Metode tidak diizinkan", 405);
  const { direction, grams, notes } = await body(request);
  if ((direction !== "in" && direction !== "out") ||
      typeof grams !== "number" || !Number.isSafeInteger(grams) || grams <= 0) {
    return bad("Masukkan jumlah gram bulat lebih dari nol dan pilih jenis pergerakan.");
  }

  const delta = direction === "in" ? grams : -grams;
  return transaction(async client => {
    const [material] = await client.$queryRaw<{ stock_grams: bigint }[]>`
      SELECT stock_grams FROM materials WHERE id = ${materialId} FOR UPDATE
    `;
    if (!material) return bad("Filament tidak ditemukan", 404);

    const balance = safeInteger(material.stock_grams) + delta;
    if (balance < 0 || !Number.isSafeInteger(balance)) {
      return bad(balance < 0 ? "Stok filament tidak mencukupi." : "Jumlah stok melebihi batas.", 409);
    }

    await client.material.update({ where: { id: materialId }, data: { stock_grams: BigInt(balance) } });
    await client.materialMovement.create({
      data: { material_id: materialId, delta_grams: BigInt(delta), balance_grams: BigInt(balance), notes: str(notes, 500) },
    });
    return result({ stock_grams: balance }, 201);
  });
}
