import type { EntityConfig } from "@/features/global/entities/types";

export const expensesConfig: EntityConfig = {
  title: "Pengeluaran",
  endpoint: "expenses",
  fields: [
    { key: "date", label: "Tanggal", type: "date", required: true },
    { key: "category_id", label: "Kategori biaya", type: "reference" },
    { key: "description", label: "Deskripsi", type: "textarea", required: true },
    { key: "amount", label: "Nominal", type: "number", required: true },
    { key: "sale_id", label: "Terkait transaksi", type: "reference" },
    { key: "product_id", label: "Terkait produk", type: "reference" },
    {
      key: "included_in_item_cost",
      label: "Sudah dihitung dalam biaya item",
      type: "checkbox",
      help: "Centang jika biaya ini sudah masuk biaya produksi item. Laporan tidak akan menguranginya dua kali.",
    },
    { key: "notes", label: "Catatan", type: "textarea" },
  ],
  renderCell(key, value) {
    if (key === "included_in_item_cost") {
      return Number(value) ? "Termasuk biaya item" : "Pengeluaran terpisah";
    }
  },
  columns: [
    ["date", "Tanggal"],
    ["description", "Deskripsi"],
    ["category_id", "Kategori"],
    ["amount", "Nominal"],
    ["included_in_item_cost", "Perhitungan"],
  ],
};
