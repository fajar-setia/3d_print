import { Search } from "lucide-react";
import { formatDate, rupiah } from "../format";
import type { DashboardStore } from "../use-dashboard";

export default function SalesSection({ store }: { store: DashboardStore }) {
  const { filtered, loading, query, setQuery, updateSale } = store;
  return (
    <section className="card panel">
      <div className="list-toolbar">
        <div className="search">
          <Search size={18} />
          <input
            aria-label="Cari penjualan"
            placeholder="Cari nomor atau pelanggan…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="muted">{filtered.length} transaksi</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Nomor</th>
              <th>Tanggal</th>
              <th>Pelanggan</th>
              <th>Total</th>
              <th>Pembayaran</th>
              <th>Pesanan</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={String(r.id)}>
                <td>
                  <strong>{String(r.number)}</strong>
                </td>
                <td>{formatDate(r.date)}</td>
                <td>{String(r.customer_name || "—")}</td>
                <td>{rupiah(r.total)}</td>
                <td>
                  <select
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
                <td>
                  <select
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
        <div className="empty-state">
          {loading ? "Memuat penjualan…" : "Belum ada penjualan."}
        </div>
      )}
    </section>
  );
}
