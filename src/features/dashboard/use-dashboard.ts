import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client/api";
import { configs, empty, numeric } from "./configs";
import { today } from "./format";
import type { Row, Section } from "./types";
import { useRouter } from "next/navigation";

export function useDashboard(initialSection: Section) {
  const router = useRouter();
  const [user, setUser] = useState<Row | null>(null),
    [checking, setChecking] = useState(true),
    [login, setLogin] = useState({ username: "", password: "" }),
    [section, setSection] = useState<Section>(initialSection),
    [mobile, setMobile] = useState(false),
    [rows, setRows] = useState<Row[]>([]),
    [categories, setCategories] = useState<Row[]>([]),
    [expenseCategories, setExpenseCategories] = useState<Row[]>([]),
    [expenseSales, setExpenseSales] = useState<Row[]>([]),
    [productCategoryFilter, setProductCategoryFilter] = useState(""),
    [productStatusFilter, setProductStatusFilter] = useState("all"),
    [reportStatus, setReportStatus] = useState("all"),
    [products, setProducts] = useState<Row[]>([]),
    [summary, setSummary] = useState<Row | null>(null),
    [settings, setSettings] = useState<Row>({}),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [query, setQuery] = useState(""),
    [editing, setEditing] = useState<Row | null>(null),
    [form, setForm] = useState<Record<string, string>>({}),
    [saleItems, setSaleItems] = useState<
      {
        product_id: string;
        quantity: string;
        unit_price: string;
        unit_cost: string;
      }[]
    >([{ product_id: "", quantity: "1", unit_price: "0", unit_cost: "0" }]),
    [period, setPeriod] = useState({
      from: today().slice(0, 8) + "01",
      to: today(),
    }),
    [expenseCatMode, setExpenseCatMode] = useState(false);
  const load = useCallback(
    async (s: Section) => {
      setLoading(true);
      setError("");
      if (s === "dashboard" || s === "reports") setSummary(null);
      try {
        if (s === "dashboard" || s === "reports")
          setSummary(
            await api(
              `reports/summary?from=${period.from}&to=${period.to}&status=${reportStatus}`,
            ),
          );
        if (
          ["categories", "products", "materials", "sales", "expenses"].includes(
            s,
          )
        )
          setRows(await api(configs[s]?.endpoint || "sales"));
        if (s === "settings") setSettings(await api("settings"));
        if (["products", "sales", "expenses"].includes(s))
          setProducts(await api("products"));
        if (["products", "sales"].includes(s))
          setCategories(await api("categories"));
        if (s === "expenses") {
          setExpenseCategories(await api("expense-categories"));
          setExpenseSales(await api("sales"));
        }
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [period, reportStatus],
  );
  useEffect(() => {
    api("auth/me")
      .then((v) => setUser(v.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);
  useEffect(() => { setSection(initialSection); }, [initialSection]);
  useEffect(() => {
    if (user) void load(section);
  }, [user, section, load]);
  const notify = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4000);
  };
  const changeSection = (s: Section) => {
    setSection(s);
    router.push(s === "dashboard" ? "/dashboard" : `/${s}`);
    setEditing(null);
    setMobile(false);
    setQuery("");
    setError("");
  };
  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const v = await api("auth/login", "POST", login);
      setUser(v.user);
      setLogin({ username: "", password: "" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  const logout = async () => {
    try {
      await api("auth/logout", "POST");
    } finally {
      setUser(null);
      setSummary(null);
      setRows([]);
    }
  };
  const startEdit = (row?: Row) => {
    const cfg = configs[section];
    if (!cfg) return;
    const defaults = empty(cfg.fields);
    setEditing(row || {});
    setForm(
      Object.fromEntries(
        cfg.fields.map((f) => [f.key, String(row?.[f.key] ?? defaults[f.key])]),
      ),
    );
  };
  const saveEntity = async (e: React.FormEvent) => {
    e.preventDefault();
    const cfg = configs[section];
    if (!cfg) return;
    setError("");
    setLoading(true);
    try {
      const payload: Row = {};
      for (const f of cfg.fields) {
        const v = form[f.key] ?? "";
        payload[f.key] = numeric.has(f.key)
          ? v === ""
            ? null
            : Number(v)
          : f.key === "active" || f.key === "included_in_item_cost"
            ? v === "1"
            : v;
      }
      await api(
        cfg.endpoint + (editing?.id ? "/" + editing.id : ""),
        editing?.id ? "PUT" : "POST",
        payload,
      );
      setEditing(null);
      await load(section);
      notify("Data berhasil disimpan");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  const archive = async (row: Row) => {
    if (!confirm(`Arsipkan ${String(row.name || row.description)}?`)) return;
    try {
      await api(`${configs[section]?.endpoint}/${row.id}`, "DELETE");
      await load(section);
      notify("Data berhasil diarsipkan");
    } catch (e) {
      setError((e as Error).message);
    }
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
    setEditing({});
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
    setLoading(true);
    try {
      await api("sales", "POST", {
        ...form,
        discount: Number(form.discount) || 0,
        additional_cost: Number(form.additional_cost) || 0,
        items: saleItems.map((i) => ({
          product_id: Number(i.product_id),
          quantity: Number(i.quantity),
          unit_price: Number(i.unit_price),
          unit_cost: Number(i.unit_cost),
        })),
      });
      setEditing(null);
      await load("sales");
      notify("Penjualan berhasil dicatat");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  const updateSale = async (row: Row, key: string, value: string) => {
    try {
      await api(`sales/${row.id}`, "PATCH", { [key]: value });
      await load("sales");
      notify("Status diperbarui");
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const filtered = rows.filter(
    (r) =>
      (section !== "products" ||
        ((!productCategoryFilter ||
          String(r.category_id) === productCategoryFilter) &&
          (productStatusFilter === "all" ||
            String(Number(r.active)) === productStatusFilter))) &&
      (!query ||
        Object.values(r).some((v) =>
          String(v ?? "")
            .toLowerCase()
            .includes(query.toLowerCase()),
        )),
  );
  return {
    user,
    checking,
    login,
    setLogin,
    submitLogin,
    logout,
    section,
    changeSection,
    mobile,
    setMobile,
    rows,
    categories,
    expenseCategories,
    expenseSales,
    products,
    summary,
    settings,
    setSettings,
    loading,
    error,
    setError,
    notice,
    notify,
    query,
    setQuery,
    editing,
    setEditing,
    form,
    setForm,
    saleItems,
    setSaleItems,
    saleTotal,
    beginSale,
    saveSale,
    updateSale,
    period,
    setPeriod,
    reportStatus,
    setReportStatus,
    productCategoryFilter,
    setProductCategoryFilter,
    productStatusFilter,
    setProductStatusFilter,
    expenseCatMode,
    setExpenseCatMode,
    startEdit,
    saveEntity,
    archive,
    filtered,
    load,
  };
}

export type DashboardStore = ReturnType<typeof useDashboard>;
