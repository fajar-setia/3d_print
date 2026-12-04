import type { ReactNode } from "react";
import SummaryMetrics from "./SummaryMetrics";
import DailySalesChart from "./charts/DailySalesChart";
import TopProductsChart from "./charts/TopProductsChart";
import WeeklySalesChart from "./charts/WeeklySalesChart";
import { formatDate, rupiah, statusLabel, today } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import type { SummaryStore } from "./use-summary";
import { card, activeBadge, inactiveBadge } from "@/features/global/ui-classes";

export default function SummarySection({
  store,
  salesTitle,
  sales,
  toolbar,
  rightTopSlot,
  overview,
  dailyChart,
  weeklyChart,
  children,
}: {
  store: SummaryStore;
  salesTitle: string;
  sales: Row[];
  toolbar?: ReactNode;
  rightTopSlot?: ReactNode;
  overview?: ReactNode;
  dailyChart?: ReactNode;
  weeklyChart?: ReactNode;
  children?: ReactNode;
}) {
  const { summary, loading, period, setPeriod } = store;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-panel-border bg-surface p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl bg-control px-3 py-1.5 text-xs font-medium text-muted">

            <input
              className="min-w-0 bg-transparent font-semibold text-ink"
              type="date"
              aria-label="Dari tanggal"
              value={period.from}
              onChange={(e) => setPeriod({ ...period, from: e.target.value })}
            />
            <span className="text-muted">—</span>
            <input
              className="min-w-0 bg-transparent font-semibold text-ink"
              type="date"
              aria-label="Sampai tanggal"
              value={period.to}
              onChange={(e) => setPeriod({ ...period, to: e.target.value })}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {
              label: "Hari ini",
              action: () => setPeriod({ from: today(), to: today() }),
            },
            {
              label: "7 hari",
              action: () => {
                const d = new Date(today() + "T12:00:00+07:00");
                d.setUTCDate(d.getUTCDate() - 6);
                setPeriod({ from: d.toISOString().slice(0, 10), to: today() });
              },
            },
            {
              label: "Minggu ini",
              action: () => {
                const d = new Date(today() + "T12:00:00+07:00");
                const day = (d.getUTCDay() + 6) % 7;
                d.setUTCDate(d.getUTCDate() - day);
                setPeriod({ from: d.toISOString().slice(0, 10), to: today() });
              },
            },
            {
              label: "Bulan ini",
              action: () =>
                setPeriod({ from: today().slice(0, 8) + "01", to: today() }),
            },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.action}
              className="min-h-9 rounded-md bg-control px-3 mobile:min-h-11 text-xs font-semibold text-muted transition hover:bg-primary hover:text-ink"
            >
              {btn.label}
            </button>
          ))}
          {toolbar}
        </div>
      </div>

      {loading && !summary ? (
        <div className="rounded-xl border border-panel-border bg-surface p-6 text-sm text-muted">
          Memuat ringkasan…
        </div>
      ) : summary ? (
        <>
          {overview}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-6">
              {!overview && <SummaryMetrics summary={summary} />}

              {dailyChart ?? <DailySalesChart rows={summary.daily_sales ?? []} />}

              <section className={`${card} px-4`}>
                <h2 className="py-4 text-base">{salesTitle}</h2>
                {sales.length ? (
                  <ul className="divide-y divide-divider border-t border-divider">
                    {sales.map((sale) => (
                      <li key={String(sale.id ?? sale.number)} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                        <div className="min-w-0 flex-1 basis-36">
                          <p className="mb-0 truncate text-sm font-semibold">
                            {String(sale.customer_name || "Pelanggan umum")}
                          </p>
                          <p className="mb-0 break-words text-xs text-muted">
                            {String(sale.number)} / {formatDate(sale.date)}
                          </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums">{rupiah(sale.total)}</span>
                        <span className={sale.order_status === "completed" ? activeBadge : inactiveBadge}>
                          {statusLabel(String(sale.order_status))}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mb-0 border-t border-divider py-5 text-sm text-muted">Belum ada transaksi pada periode ini.</p>
                )}
              </section>
              {children}
            </div>

            <aside className="min-w-0 space-y-6">
              {rightTopSlot}
              {weeklyChart ?? <WeeklySalesChart rows={summary.weekly_sales ?? []} />}
              <TopProductsChart rows={summary.top_products ?? []} />
            </aside>
          </div>
        </>
      ) : null}
    </>
  );
}