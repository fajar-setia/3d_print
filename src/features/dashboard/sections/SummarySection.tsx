import { Download } from "lucide-react";
import DailySalesChart from "../charts/DailySalesChart";
import TopProductsChart from "../charts/TopProductsChart";
import WeeklySalesChart from "../charts/WeeklySalesChart";
import { formatDate, rupiah, statusLabel, today } from "../format";
import type { Row } from "../types";
import type { DashboardStore } from "../use-dashboard";

export default function SummarySection({ store }: { store: DashboardStore }) {
  const {
    section,
    summary,
    loading,
    period,
    setPeriod,
    reportStatus,
    setReportStatus,
  } = store;
  return (
    <>
      <div className="toolbar period">
        <label>
          Dari
          <input
            type="date"
            value={period.from}
            onChange={(e) => setPeriod({ ...period, from: e.target.value })}
          />
        </label>
        <label>
          Sampai
          <input
            type="date"
            value={period.to}
            onChange={(e) => setPeriod({ ...period, to: e.target.value })}
          />
        </label>
        <div className="quick-period">
          <button onClick={() => setPeriod({ from: today(), to: today() })}>
            Hari ini
          </button>
          <button
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() - 6);
              setPeriod({
                from: d.toISOString().slice(0, 10),
                to: today(),
              });
            }}
          >
            7 hari
          </button>
          <button
            onClick={() =>
              setPeriod({
                from: today().slice(0, 8) + "01",
                to: today(),
              })
            }
          >
            Bulan ini
          </button>
          <button
            onClick={() => {
              const d = new Date(today() + "T12:00:00+07:00");
              const day = (d.getUTCDay() + 6) % 7;
              d.setUTCDate(d.getUTCDate() - day);
              setPeriod({
                from: d.toISOString().slice(0, 10),
                to: today(),
              });
            }}
          >
            Minggu ini
          </button>
        </div>
        {section === "reports" && (
          <label>
            Status pesanan
            <select
              value={reportStatus}
              onChange={(e) => setReportStatus(e.target.value)}
            >
              <option value="all">Semua aktif</option>
              <option value="new">Baru</option>
              <option value="processing">Diproses</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </label>
        )}
        {section === "reports" && (
          <a
            className="button secondary"
            href={`/api/reports/sales.csv?from=${period.from}&to=${period.to}&status=${reportStatus}`}
          >
            <Download size={17} />
            Ekspor CSV
          </a>
        )}
      </div>
      {loading && !summary ? (
        <p>Memuat laporan…</p>
      ) : summary ? (
        <>
          <div className="metric-grid">
            {[
              ["Omzet", summary.revenue],
              ["Transaksi", summary.transaction_count],
              ["Biaya produksi", summary.production_cost],
              ["Pengeluaran", summary.expense_total],
              ["Estimasi laba", summary.estimated_profit],
            ].map(([label, value]) => (
              <article className="metric card" key={String(label)}>
                <span>{String(label)}</span>
                <strong>
                  {label === "Transaksi" ? String(value) : rupiah(value)}
                </strong>
              </article>
            ))}
          </div>
          <div className="dashboard-grid charts-grid">
            <DailySalesChart rows={(summary.daily_sales as Row[]) || []} />
            <TopProductsChart rows={(summary.top_products as Row[]) || []} />
          </div>
          <WeeklySalesChart rows={(summary.weekly_sales as Row[]) || []} />
          <section className="card panel">
            <h2>
              {section === "dashboard" ? "Transaksi terbaru" : "Data penjualan"}
            </h2>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Nomor</th>
                    <th>Tanggal</th>
                    <th>Pelanggan</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    ((section === "dashboard"
                      ? summary.recent_sales
                      : summary.sales) as Row[]) || []
                  ).map((r, i) => (
                    <tr key={i}>
                      <td>{String(r.number)}</td>
                      <td>{formatDate(r.date)}</td>
                      <td>{String(r.customer_name || "—")}</td>
                      <td>{rupiah(r.total)}</td>
                      <td>
                        <span
                          className={
                            "badge " +
                            (r.order_status === "cancelled" ? "gray" : "green")
                          }
                        >
                          {statusLabel(String(r.order_status))}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!(
              ((section === "dashboard"
                ? summary.recent_sales
                : summary.sales) as Row[]) || []
            ).length && <p className="empty-small">Belum ada transaksi.</p>}
          </section>
          {section === "reports" && (
            <section className="card panel">
              <h2>Penjualan mingguan</h2>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Minggu mulai</th>
                      <th>Omzet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {((summary.weekly_sales as Row[]) || []).map((w, i) => (
                      <tr key={i}>
                        <td>{formatDate(w.week_start)}</td>
                        <td>{rupiah(w.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!((summary.weekly_sales as Row[]) || []).length && (
                <p className="empty-small">
                  Belum ada penjualan mingguan.
                </p>
              )}
            </section>
          )}
          {section === "reports" && (
            <p className="report-note">
              Estimasi laba = omzet penjualan pada periode ini − biaya
              produksi item penjualan tersebut − pengeluaran bertanggal
              dalam periode ini yang belum termasuk biaya item.
              Transaksi batal tidak masuk omzet; pengeluaran terkait
              transaksi batal juga dikecualikan dari laba.
            </p>
          )}
        </>
      ) : null}
    </>
  );
}
