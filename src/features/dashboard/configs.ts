import { today } from "./format";
import type { Field, Section } from "./types";

export const configs: Partial<
  Record<
    Section,
    {
      title: string;
      endpoint: string;
      fields: Field[];
      columns: [string, string][];
    }
  >
> = {
  categories: {
    title: "Kategori",
    endpoint: "categories",
    fields: [
      { key: "name", label: "Nama kategori", required: true },
      { key: "description", label: "Deskripsi" },
      {
        key: "active",
        label: "Status",
        type: "select",
        options: [
          { value: "1", label: "Aktif" },
          { value: "0", label: "Nonaktif" },
        ],
      },
    ],
    columns: [
      ["name", "Nama kategori"],
      ["description", "Deskripsi"],
      ["active", "Status"],
    ],
  },
  products: {
    title: "Produk",
    endpoint: "products",
    fields: [
      { key: "name", label: "Nama produk", required: true },
      { key: "sku", label: "SKU" },
      { key: "category_id", label: "Kategori", type: "category" },
      { key: "description", label: "Deskripsi" },
      { key: "image_url", label: "Foto produk", type: "photo" },
      { key: "price", label: "Harga jual", type: "number", required: true },
      {
        key: "production_cost",
        label: "Estimasi biaya produksi",
        type: "number",
      },
      {
        key: "active",
        label: "Status",
        type: "select",
        options: [
          { value: "1", label: "Aktif" },
          { value: "0", label: "Nonaktif" },
        ],
      },
      { key: "notes", label: "Catatan" },
    ],
    columns: [
      ["image_url", "Foto"],
      ["name", "Produk"],
      ["sku", "SKU"],
      ["category_id", "Kategori"],
      ["price", "Harga"],
      ["active", "Status"],
    ],
  },
  materials: {
    title: "Material",
    endpoint: "materials",
    fields: [
      { key: "name", label: "Nama material", required: true },
      { key: "brand", label: "Jenis / merek" },
      { key: "color", label: "Warna" },
      { key: "unit", label: "Satuan" },
      {
        key: "price_per_kg",
        label: "Harga per kilogram",
        type: "number",
        required: true,
      },
      { key: "notes", label: "Catatan" },
    ],
    columns: [
      ["name", "Material"],
      ["brand", "Merek"],
      ["color", "Warna"],
      ["price_per_kg", "Harga/kg"],
    ],
  },
  expenses: {
    title: "Pengeluaran",
    endpoint: "expenses",
    fields: [
      { key: "date", label: "Tanggal", type: "date", required: true },
      { key: "category_id", label: "Kategori biaya", type: "expense-category" },
      { key: "description", label: "Deskripsi", required: true },
      { key: "amount", label: "Nominal", type: "number", required: true },
      { key: "sale_id", label: "Terkait transaksi", type: "sale" },
      { key: "product_id", label: "Terkait produk", type: "product" },
      {
        key: "included_in_item_cost",
        label: "Sudah dihitung dalam biaya item",
        type: "checkbox",
      },
      { key: "notes", label: "Catatan" },
    ],
    columns: [
      ["date", "Tanggal"],
      ["description", "Deskripsi"],
      ["category_id", "Kategori"],
      ["amount", "Nominal"],
      ["included_in_item_cost", "Perhitungan"],
    ],
  },
};
export const numeric = new Set([
  "price",
  "production_cost",
  "price_per_kg",
  "amount",
  "category_id",
  "quantity",
  "unit_price",
  "unit_cost",
  "discount",
  "additional_cost",
  "sale_id",
  "product_id",
]);
export const empty = (fields: Field[]) =>
  Object.fromEntries(
    fields.map((f) => [
      f.key,
      f.type === "date"
        ? today()
        : f.key === "active"
          ? "1"
          : f.key === "included_in_item_cost"
            ? "0"
            : f.key === "unit"
              ? "gram"
              : f.type === "number"
                ? "0"
                : "",
    ]),
  );
