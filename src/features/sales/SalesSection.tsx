import {
  panel,
  listToolbar,
  searchBox,
  searchInput,
  dataTable,
  tableHeading,
  tableCell,
  fieldInput,
} from "@/features/global/ui-classes";
import { Search } from "lucide-react";
import { formatDate, rupiah } from "@/features/global/format";
import type { SalesStore } from "./use-sales";

export default function SalesSection({ store }: { store: SalesStore }) {
  const { filtered, loading, query, setQuery, updateSale } = store;
  return (
    <section className={panel}>
      <div className={listToolbar}>
        <div className={searchBox}>
          <Search size={18} />
          <input
            className={searchInput}
            aria-label="Cari penjualan"
            placeholder="Cari nomor atau pelanggan…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="ml-auto text-[0.78rem] text-muted compact:ml-0">{filtered.length} transaksi</span>
      </div>
      <div className="overflow-auto">
        <table className={dataTable}>
          <thead>
            <tr>
              <th className={tableHeading}>Nomor</th>
              <th className={tableHeading}>Tanggal</th>
              <th className={tableHeading}>Pelanggan</th>
              <th className={tableHeading}>Total</th>
              <th className={tableHeading}>Pembayaran</th>
              <th className={tableHeading}>Pesanan</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={String(r.id)}>
                <td className={tableCell}>
                  <strong>{String(r.number)}</strong>
                </td>
                <td className={tableCell}>{formatDate(r.date)}</td>
                <td className={tableCell}>{String(r.customer_name || "—")}</td>
                <td className={tableCell}>{rupiah(r.total)}</td>
                <td className={tableCell}>
                  <select
                    className={fieldInput}
                    aria-label={"Status pembayaran " + r.number}
                    value={String(r.payment_status)}
                    onChange={(e) =>
                      updateSale(r, "payment_status", e.target.value)
                    }
                  >
                    {[
                      ["unpaid", "Belum dibayar"],
                      ["partial", "Sebagian"],
                      ["paid", "Lunas"],
                    ].map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </td>
                <td className={tableCell}>
                  <select
                    className={fieldInput}
                    aria-label={"Status pesanan " + r.number}
                    value={String(r.order_status)}
                    onChange={(e) =>
                      updateSale(r, "order_status", e.target.value)
                    }
                  >
                    {[
                      ["new", "Baru"],
                      ["processing", "Diproses"],
                      ["completed", "Selesai"],
                      ["cancelled", "Dibatalkan"],
                    ].map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && (
        <div className="px-5 py-[60px] text-center text-subtle">
          {loading ? "Memuat penjualan…" : "Belum ada penjualan."}
        </div>
      )}
    </section>
  );
}
