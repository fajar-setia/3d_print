import {
  iconButton,
  panel,
  listToolbar,
  searchBox,
  searchInput,
  dataTable,
  tableHeading,
  tableCell,
  activeBadge,
  inactiveBadge,
} from "@/features/global/ui-classes";
import { Pencil, Search, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import type { EntityStore } from "./use-entities";

export default function EntityListSection({
  store,
  rows,
  toolbar,
  rowActions,
}: {
  store: EntityStore;
  rows: Row[];
  toolbar?: ReactNode;
  rowActions?: (row: Row) => ReactNode;
}) {
  const {
    config,
    references,
    loading,
    query,
    setQuery,
    startEdit,
    archive,
  } = store;
  const formatCell = (k: string, v: unknown) => {
    const custom = config.renderCell?.(k, v);
    if (custom !== undefined) return custom;
    const field = config.fields.find((field) => field.key === k);
    if (field?.valueType === "boolean")
      return (
        <span className={Number(v) ? activeBadge : inactiveBadge}>
          {Number(v) ? "Aktif" : "Nonaktif"}
        </span>
      );
    if (field?.type === "number") return rupiah(v);
    if (field?.type === "date") return formatDate(v);
    if (field?.type === "reference") {
      const target = references[k]?.find((row) => String(row.id) === String(v));
      return String(target?.name ?? target?.number ?? "—");
    }
    return String(v ?? "—") || "—";
  };
  return (
    <section className={panel}>
      <div className={listToolbar}>
        <div className={searchBox}>
          <Search size={18} />
          <input
            className={searchInput}
            aria-label="Cari data"
            placeholder="Cari data…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {toolbar}
        <span className="ml-auto text-[0.78rem] text-muted compact:ml-0">{rows.length} data</span>
      </div>
      <div className="overflow-auto">
        <table className={dataTable}>
          <thead>
            <tr>
              {config.columns.map(([k, label]) => (
                <th className={tableHeading} key={k}>{label}</th>
              ))}
              <th className={`${tableHeading} text-right`}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}>
                {config.columns.map(([k]) => (
                  <td className={tableCell} key={k}>{formatCell(k, r[k])}</td>
                ))}
                <td className={`${tableCell} text-right whitespace-nowrap`}>
                  {rowActions?.(r)}
                  <button
                    className={iconButton}
                    aria-label={"Ubah " + String(r.name || r.description)}
                    onClick={() => startEdit(r)}
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    className={`${iconButton} text-danger!`}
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
      {!rows.length && (
        <div className="px-5 py-[60px] text-center text-subtle">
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
