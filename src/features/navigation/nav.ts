import {
  LayoutDashboard,
  Tags,
  Box,
  Layers3,
  ShoppingCart,
  ReceiptText,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";

export const nav = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["categories", "Kategori", Tags],
  ["products", "Produk", Box],
  ["materials", "Material", Layers3],
  ["sales", "Penjualan", ShoppingCart],
  ["expenses", "Pengeluaran", ReceiptText],
  ["reports", "Laporan", ChartNoAxesCombined],
  ["settings", "Pengaturan", Settings],
] as const;
