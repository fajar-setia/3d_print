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
  const { config, references, loading, query, setQuery, startEdit, archive } =
    store;

  const formatCell = (k: string, v: unknown) => {
    const custom = config.renderCell?.(k, v);
    if (custom !== undefined) return custom;

    const field = config.fields.find((field) => field.key === k);
    if (field?.valueType === "boolean") {
      const isActive = Boolean(Number(v));
      return (
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${
            isActive
              ? "border-success-ink/25 bg-success text-success-ink"
              : "border-danger-ink/25 bg-error text-danger-ink"
          }`}
        >
          <span
            className={`size-2 shrink-0 rounded-full ${
              isActive ? "bg-success-ink" : "bg-danger-ink"
            }`}
          />
          <span>{isActive ? "Aktif" : "Nonaktif"}</span>
        </span>
      );
    }
    if (field?.type === "number") return rupiah(v);
    if (field?.type === "date") return formatDate(v);
    if (field?.type === "reference") {
      const target = references[k]?.find((row) => String(row.id) === String(v));
      return String(target?.name ?? target?.number ?? "—");
    }
    return String(v ?? "—") || "—";
  };

  return (
    <section className="rounded-3xl bg-surface p-5 shadow-2xs sm:p-6">
      {/* Toolbar Pencarian, Filter & Penghitung Data */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
            />
            <input
              className="w-full rounded-full border border-transparent bg-control py-2.5 pr-4 pl-10 text-xs font-medium text-ink placeholder:text-muted transition focus:border-input-focus focus:bg-surface"
              aria-label="Cari data"
              placeholder="Cari data…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {toolbar}
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-ink">
          {rows.length} data
        </span>
      </div>

      {/* Tabel Data */}
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center">
            <thead>
              <tr className="border-b border-panel-border text-[11px] font-bold tracking-wider text-muted uppercase">
                {config.columns.map(([k, label], idx) => (
                  <th
                    key={k}
                    className={`px-4 py-3 text-center ${idx === 0 ? "pr-4 pl-2" : "px-4"}`}
                  >
                    {label}
                  </th>
                ))}
                <th className="py-3 pr-2 pl-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {rows.map((r) => (
                <tr
                  key={String(r.id)}
                  className="group transition-colors hover:bg-control/70"
                >
                  {config.columns.map(([k], idx) => (
                    <td
                      key={k}
                      className={`px-4 py-3.5 text-center text-xs ${
                        idx === 0
                          ? "font-bold text-ink"
                          : "font-medium text-muted"
                      }`}
                    >
                      <div className="flex items-center justify-center">
                        {formatCell(k, r[k])}
                      </div>
                    </td>
                  ))}
                  <td className="py-3.5 pr-2 pl-4 text-center whitespace-nowrap">
                    <div className="inline-flex items-center justify-center gap-1">
                      {rowActions?.(r)}
                      <button
                        type="button"
                        className="grid size-8 cursor-pointer place-items-center rounded-xl text-muted transition hover:bg-control hover:text-ink"
                        aria-label={"Ubah " + String(r.name || r.description)}
                        title="Ubah"
                        onClick={() => startEdit(r)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="grid size-8 cursor-pointer place-items-center rounded-xl text-danger-ink transition hover:bg-error hover:text-danger-ink"
                        aria-label={
                          "Arsipkan " + String(r.name || r.description)
                        }
                        title="Arsipkan"
                        onClick={() => archive(r)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl bg-control px-5 py-14 text-center">
          <p className="mb-1 text-sm font-bold text-ink">
            {loading
              ? "Memuat data…"
              : query
                ? "Tidak ada data yang cocok"
                : "Belum ada data"}
          </p>
          {!loading && !query && (
            <p className="mb-0 text-xs text-muted">
              Mulai dengan menambahkan data baru menggunakan tombol di atas.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
