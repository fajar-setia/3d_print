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
};
