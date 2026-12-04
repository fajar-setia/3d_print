import type { SaleItem } from "./types";

export function salePayload(form: Record<string, string>, items: SaleItem[]) {
  return {
    ...form,
    discount: Number(form.discount) || 0,
    additional_cost: Number(form.additional_cost) || 0,
    items: items.map((item) => ({
      product_id: Number(item.product_id),
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      unit_cost: Number(item.unit_cost),
    })),
  };
}
