import type { EntityConfig } from "@/features/global/entities/types";

export const materialsConfig: EntityConfig = {
  title: "Material",
  endpoint: "materials",
  fields: [
    { key: "name", label: "Nama material", required: true },
    { key: "brand", label: "Jenis / merek" },
    { key: "color", label: "Warna" },
    { key: "unit", label: "Satuan", defaultValue: "gram" },
    {
      key: "price_per_kg",
      label: "Harga per kilogram",
      type: "number",
      required: true,
    },
    { key: "notes", label: "Catatan", type: "textarea" },
  ],
  columns: [
    ["name", "Material"],
    ["brand", "Merek"],
    ["color", "Warna"],
    ["price_per_kg", "Harga/kg"],
  ],
};
