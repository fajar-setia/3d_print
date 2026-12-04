import { useMemo, useState } from "react";
import { filterRows } from "@/features/global/filter-rows";
import { today } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import { useFeedback } from "@/features/global/use-feedback";
import { useLoad } from "@/features/global/use-load";
import { api } from "@/lib/client/api";
import { salePayload } from "./form";
import type { SaleItem } from "./types";

const loadSales = (): Promise<Row[]> => api("sales");
const loadProducts = (): Promise<Row[]> => api("products");

export function useSales() {
  const sales = useLoad(loadSales);
  const products = useLoad(loadProducts);
  const { error, setError, notice, notify } = useFeedback();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [saleItems, setSaleItems] = useState<SaleItem[]>([
    { product_id: "", quantity: "1", unit_price: "0", unit_cost: "0" },
  ]);

  const reload = async () => {
    await Promise.all([sales.reload(), products.reload()]);
  };

  const saleTotal = useMemo(
    () =>
      Math.max(
        0,
        saleItems.reduce(
          (n, it) =>
            n + (Number(it.quantity) || 0) * (Number(it.unit_price) || 0),
          0,
        ) -
          (Number(form.discount) || 0) +
          (Number(form.additional_cost) || 0),
      ),
    [saleItems, form],
  );
  const beginSale = () => {
    setEditing(true);
    setSaleItems([
      { product_id: "", quantity: "1", unit_price: "0", unit_cost: "0" },
    ]);
    setForm({
      date: today(),
      customer_name: "",
      customer_contact: "",
      discount: "0",
      additional_cost: "0",
      payment_method: "cash",
      payment_status: "unpaid",
      order_status: "new",
      notes: "",
    });
  };
  const saveSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api("sales", "POST", salePayload(form, saleItems));
      setEditing(false);
      await reload();
      notify("Penjualan berhasil dicatat");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const updateSale = async (row: Row, key: string, value: string) => {
    setError("");
    try {
      await api(`sales/${row.id}`, "PATCH", { [key]: value });
      await reload();
      notify("Status diperbarui");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return {
    filtered: filterRows(sales.data ?? [], query),
    products: products.data ?? [],
    loading: sales.loading || products.loading || saving,
    error: error || sales.error || products.error,
    notice,
    query,
    setQuery,
    editing,
    closeSale: () => setEditing(false),
    form,
    setForm,
    saleItems,
    setSaleItems,
    saleTotal,
    beginSale,
    saveSale,
    updateSale,
  };
}

export type SalesStore = ReturnType<typeof useSales>;
