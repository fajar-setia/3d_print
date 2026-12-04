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
  ["hpp", "Kalkulator HPP", Calculator],
  ["materials", "Stok Filament", Layers3],
  ["expenses", "Pengeluaran", ReceiptText],
  ["reports", "Laporan Keuangan", ChartNoAxesCombined],
  ["settings", "Pengaturan", Settings],
] as const;
