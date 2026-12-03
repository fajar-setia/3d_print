export type Row = Record<string, unknown>;
export type Section =
  | "dashboard"
  | "categories"
  | "products"
  | "materials"
  | "sales"
  | "expenses"
  | "reports"
  | "settings";
export type Field = {
  key: string;
  label: string;
  type?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
};
