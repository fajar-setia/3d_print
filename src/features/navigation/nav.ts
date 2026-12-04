import {
  Box,
  Calculator,
  ChartNoAxesCombined,
  LayoutDashboard,
  ReceiptText,
  Settings,
  ShoppingCart,
  Layers3,
} from "lucide-react";

export const nav = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["sales", "Transaksi Penjualan", ShoppingCart],
  ["products", "Data Produk", Box],
  ["materials", "Stok Filament", Layers3],
  ["expenses", "Pengeluaran", ReceiptText],
  ["reports", "Laporan Keuangan", ChartNoAxesCombined],
  ["settings", "Pengaturan", Settings],
  ["hpp", "Kalkulator HPP", Calculator],
] as const;
