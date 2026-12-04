import type { Row } from "../types";

export type Summary = {
  revenue: number;
  transaction_count: number;
  production_cost: number;
  expense_total: number;
  estimated_profit: number;
  daily_sales: Row[];
  top_products: Row[];
  weekly_sales: Row[];
  recent_sales: Row[];
  sales: Row[];
  paid_sales_total: number;
  recorded_expenses: Row[];
  filament_stock: { material_count: number; in_stock: number };
};
