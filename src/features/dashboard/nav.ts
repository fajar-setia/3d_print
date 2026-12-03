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
import type { Section } from "./types";

export const nav: [Section, string, React.ElementType][] = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["categories", "Kategori", Tags],
  ["products", "Produk", Box],
  ["materials", "Material", Layers3],
  ["sales", "Penjualan", ShoppingCart],
  ["expenses", "Pengeluaran", ReceiptText],
  ["reports", "Laporan", ChartNoAxesCombined],
  ["settings", "Pengaturan", Settings],
];
