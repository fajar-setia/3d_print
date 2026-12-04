import type { NextRequest } from "next/server";
import { db } from "./db";
import { all, bad, body, get, id, result, run, str } from "./http";

export async function handleMaterialStock(request: NextRequest, sub: string | undefined, method: string) {
  const materialId = id(sub);
  const findMaterial = () => get(
    "SELECT stock_grams FROM materials WHERE id = ?",
    materialId,
  );

  if (method === "GET") {
    const records = all(`
      SELECT material.stock_grams, movement.id, movement.delta_grams,
        movement.balance_grams, movement.notes, movement.created_at
      FROM materials material
      LEFT JOIN material_movements movement ON movement.material_id = material.id
      WHERE material.id = ?
      ORDER BY movement.id DESC LIMIT 50
    `, materialId);
    if (!records.length) return bad("Filament tidak ditemukan", 404);
    const movements = records
      .filter((record) => record.id !== null)
      .map(({ stock_grams, ...movement }) => movement);
    return result({ stock_grams: records[0].stock_grams, movements });
  }

  if (method !== "POST") return bad("Metode tidak diizinkan", 405);
  const { direction, grams, notes } = await body(request);
  if ((direction !== "in" && direction !== "out") ||
      typeof grams !== "number" || !Number.isSafeInteger(grams) || grams <= 0) {
    return bad("Masukkan jumlah gram bulat lebih dari nol dan pilih jenis pergerakan.");
  }

  const delta = direction === "in" ? grams : -grams;
  db.exec("BEGIN IMMEDIATE");
  try {
    const material = findMaterial();
    if (!material) {
      db.exec("ROLLBACK");
      return bad("Filament tidak ditemukan", 404);
    }

    const balance = Number(material.stock_grams) + delta;
    if (balance < 0 || !Number.isSafeInteger(balance)) {
      db.exec("ROLLBACK");
      return bad(balance < 0 ? "Stok filament tidak mencukupi." : "Jumlah stok melebihi batas.", 409);
    }

    run("UPDATE materials SET stock_grams = ? WHERE id = ?", balance, materialId);
    run(
      "INSERT INTO material_movements (material_id, delta_grams, balance_grams, notes) VALUES (?, ?, ?, ?)",
      materialId,
      delta,
      balance,
      str(notes, 500),
    );
    db.exec("COMMIT");
    return result({ stock_grams: balance }, 201);
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
