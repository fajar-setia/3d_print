import type { EntityConfig } from "@/features/global/entities/types";
import { formatGrams } from "./format-grams";

export const materialsConfig: EntityConfig = {
  title: "Stok Filament",
  itemLabel: "Filament",
  description: "Pantau saldo dalam gram dan catat filament masuk atau keluar.",
  endpoint: "materials",
  fields: [
    { key: "name", label: "Nama filament", required: true },
    { key: "brand", label: "Jenis / merek" },
    { key: "color", label: "Warna" },
    {
      key: "price_per_kg",
      label: "Harga per kilogram",
      type: "number",
      required: true,
    },
    { key: "notes", label: "Catatan", type: "textarea" },
  ],
  columns: [
    ["name", "Filament"],
    ["brand", "Jenis / merek"],
    ["color", "Warna"],
    ["price_per_kg", "Harga/kg"],
    ["stock_grams", "Stok tersedia"],
  ],
  renderCell(key, value) {
    if (key === "stock_grams") return formatGrams(Number(value ?? 0));
  },
};
