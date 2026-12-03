import { Pencil, Search, Trash2 } from "lucide-react";
import { configs } from "../configs";
import { formatDate, rupiah } from "../format";
import type { Row } from "../types";
import type { DashboardStore } from "../use-dashboard";

const catName = (id: unknown, list: Row[]) =>
  list.find((x) => String(x.id) === String(id))?.name || "—";

export default function EntityListSection({
  store,
}: {
  store: DashboardStore;
}) {
  const {
    section,
    filtered,
    loading,
    query,
    setQuery,
    productCategoryFilter,
    setProductCategoryFilter,
    productStatusFilter,
    setProductStatusFilter,
    categories,
    expenseCategories,
    startEdit,
    archive,
  } = store;
  const formatCell = (k: string, v: unknown) => {
    if (k === "image_url") return v ? <img className="product-thumb" src={String(v)} alt="Foto produk" /> : "—";
    if (k === "included_in_item_cost")
      return Number(v) ? "Termasuk biaya item" : "Pengeluaran terpisah";
    if (k === "active")
      return (
        <span className={"badge " + (Number(v) ? "green" : "gray")}>
          {Number(v) ? "Aktif" : "Nonaktif"}
        </span>
      );
    if (
      [
        "price",
        "production_cost",
        "price_per_kg",
        "amount",
        "total",
        "subtotal",
      ].includes(k)
    )
      return rupiah(v);
    if (k === "date") return formatDate(v);
    if (k === "category_id")
      return String(
        catName(v, section === "expenses" ? expenseCategories : categories),
      );
    return String(v ?? "—") || "—";
  };
  return (
    <section className="card panel">
      <div className="list-toolbar">
        <div className="search">
          <Search size={18} />
          <input
            aria-label="Cari data"
            placeholder="Cari data…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {section === "products" && (
          <>
            <select
              aria-label="Filter kategori produk"
              value={productCategoryFilter}
              onChange={(e) => setProductCategoryFilter(e.target.value)}
            >
              <option value="">Semua kategori</option>
              {categories.map((c) => (
                <option key={String(c.id)} value={String(c.id)}>
                  {String(c.name)}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter status produk"
              value={productStatusFilter}
              onChange={(e) => setProductStatusFilter(e.target.value)}
            >
              <option value="all">Semua status</option>
              <option value="1">Aktif</option>
              <option value="0">Nonaktif</option>
            </select>
          </>
        )}
        {section === "expenses" && (
          <button
            className="button secondary"
            onClick={() => store.setExpenseCatMode(true)}
          >
            Kategori biaya
          </button>
        )}
        <span className="muted">{filtered.length} data</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {configs[section]?.columns.map(([k, label]) => (
                <th key={k}>{label}</th>
              ))}
              <th className="action-col">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={String(r.id)}>
                {configs[section]?.columns.map(([k]) => (
                  <td key={k}>{formatCell(k, r[k])}</td>
                ))}
                <td className="action-cell">
                  <button
                    className="icon-button"
                    aria-label={"Ubah " + String(r.name || r.description)}
                    onClick={() => startEdit(r)}
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    className="icon-button danger"
                    aria-label={"Arsipkan " + String(r.name || r.description)}
                    onClick={() => archive(r)}
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && (
        <div className="empty-state">
          {loading
            ? "Memuat data…"
            : query
              ? "Tidak ada data yang cocok."
              : "Belum ada data. Mulai dengan menambahkan data baru."}
        </div>
      )}
    </section>
  );
}
