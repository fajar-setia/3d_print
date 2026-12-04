import {
  panelTitle,
  card,
  panel,
  emptySmall,
  dataTable,
  tableHeading,
  tableCell,
  fieldInput,
  activeBadge,
  inactiveBadge,
} from "@/features/global/ui-classes";
import type { ReactNode } from "react";
import DailySalesChart from "./charts/DailySalesChart";
import TopProductsChart from "./charts/TopProductsChart";
import WeeklySalesChart from "./charts/WeeklySalesChart";
import { formatDate, rupiah, statusLabel, today } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import type { SummaryStore } from "./use-summary";

export default function SummarySection({
  store,
  salesTitle,
  sales,
  toolbar,
  children,
}: {
  store: SummaryStore;
  salesTitle: string;
  sales: Row[];
  toolbar?: ReactNode;
  children?: ReactNode;
}) {
  const { summary, loading, period, setPeriod } = store;
  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-center gap-[13px] rounded-[13px] border border-panel-border bg-surface p-[13px]">
        <label className="flex items-center gap-[7px] text-[0.8rem] font-bold text-period-label compact:w-full">
          Dari
          <input
            className={`${fieldInput} w-[150px]! compact:flex-1`}
            type="date"
            value={period.from}
            onChange={(e) => setPeriod({ ...period, from: e.target.value })}
          />
        </label>
        <label className="flex items-center gap-[7px] text-[0.8rem] font-bold text-period-label compact:w-full">
          Sampai
          <input
            className={`${fieldInput} w-[150px]! compact:flex-1`}
            type="date"
            value={period.to}
            onChange={(e) => setPeriod({ ...period, to: e.target.value })}
          />
        </label>
        <div className="flex gap-1 compact:w-full compact:justify-between">
          <button className="rounded-[7px] bg-period-button p-[9px] text-[0.78rem] text-period-ink" onClick={() => setPeriod({ from: today(), to: today() })}>
            Hari ini
          </button>
          <button className="rounded-[7px] bg-period-button p-[9px] text-[0.78rem] text-period-ink"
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
          <button className="rounded-[7px] bg-period-button p-[9px] text-[0.78rem] text-period-ink"
            onClick={() =>
              setPeriod({
                from: today().slice(0, 8) + "01",
                to: today(),
              })
            }
          >
            Bulan ini
          </button>
          <button className="rounded-[7px] bg-period-button p-[9px] text-[0.78rem] text-period-ink"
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
        {toolbar}
      </div>
      {loading && !summary ? (
        <p>Memuat laporan…</p>
      ) : summary ? (
        <>
          <div className="my-5 grid grid-cols-5 gap-4 narrow:grid-cols-3 mobile:grid-cols-2 compact:gap-2.5">
            {[
              ["Omzet", summary.revenue],
              ["Transaksi", summary.transaction_count],
              ["Biaya produksi", summary.production_cost],
              ["Pengeluaran", summary.expense_total],
              ["Estimasi laba", summary.estimated_profit],
            ].map(([label, value], index) => (
              <article
                className={`${card} min-h-[120px] p-5 compact:min-h-[108px] compact:p-4 motion-safe:animate-dashboard-enter motion-safe:transition-[box-shadow,transform,translate] motion-safe:duration-[180ms] motion-safe:hover:-translate-y-0.5`}
                key={String(label)}
                style={{ animationDelay: `${index * 45}ms` }}
              >
                <span className="mb-[18px] block text-[0.79rem] font-bold text-metric-label">{String(label)}</span>
                <strong className="text-[1.35rem] tracking-[-0.04em] wrap-anywhere compact:text-[1.05rem]">
                  {label === "Transaksi" ? String(value) : rupiah(value)}
                </strong>
              </article>
            ))}
          </div>
          <div className="mb-[18px] grid grid-cols-[1.4fr_1fr] gap-[18px] narrow:grid-cols-1">
            <DailySalesChart rows={summary.daily_sales ?? []} />
            <TopProductsChart rows={summary.top_products ?? []} />
          </div>
          <WeeklySalesChart rows={summary.weekly_sales ?? []} />
          <section className={panel}>
            <h2 className={panelTitle}>{salesTitle}</h2>
            <div className="overflow-auto">
              <table className={dataTable}>
                <thead>
                  <tr>
                    <th className={tableHeading}>Nomor</th>
                    <th className={tableHeading}>Tanggal</th>
                    <th className={tableHeading}>Pelanggan</th>
                    <th className={tableHeading}>Total</th>
                    <th className={tableHeading}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((r, i) => (
                    <tr key={i}>
                      <td className={tableCell}>{String(r.number)}</td>
                      <td className={tableCell}>{formatDate(r.date)}</td>
                      <td className={tableCell}>{String(r.customer_name || "—")}</td>
                      <td className={tableCell}>{rupiah(r.total)}</td>
                      <td className={tableCell}>
                        <span
                          className={
                            r.order_status === "cancelled" ? inactiveBadge : activeBadge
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
            {!sales.length && <p className={emptySmall}>Belum ada transaksi.</p>}
          </section>
          {children}
        </>
      ) : null}
    </>
  );
}
