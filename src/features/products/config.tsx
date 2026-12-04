import type { EntityConfig } from "@/features/global/entities/types";
import PhotoInput from "@/features/global/entities/PhotoInput";

export const productsConfig: EntityConfig = {
  title: "Data Produk",
  description: "Kelola produk 3D print, harga jual, dan HPP per produk.",
  itemLabel: "Produk",
  endpoint: "products",
  fields: [
    { key: "name", label: "Nama produk", required: true },
    { key: "sku", label: "SKU" },
    { key: "category_id", label: "Kategori", type: "reference" },
    { key: "description", label: "Deskripsi", type: "textarea" },
    { key: "image_url", label: "Foto produk", component: PhotoInput },
    { key: "price", label: "Harga jual", type: "number", required: true },
    {
      key: "production_cost",
      label: "HPP per unit",
      type: "number",
    },
    {
      key: "active",
      label: "Status",
      type: "select",
      valueType: "boolean",
      defaultValue: "1",
      options: [
        { value: "1", label: "Aktif" },
        { value: "0", label: "Nonaktif" },
      ],
    },
    { key: "notes", label: "Catatan", type: "textarea" },
  ],
  renderCell(key, value) {
    if (key === "image_url") {
      return value ? (
        <img className="size-[54px] rounded-[9px] object-cover" src={String(value)} alt="Foto produk" />
      ) : "—";
    }
  },
  columns: [
    ["image_url", "Foto"],
    ["name", "Produk"],
    ["sku", "SKU"],
    ["category_id", "Kategori"],
    ["price", "Harga jual"],
    ["production_cost", "HPP/unit"],
    ["active", "Status"],
  ],
};
