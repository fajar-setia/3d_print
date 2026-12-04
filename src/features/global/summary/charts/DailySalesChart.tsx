import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import { chartPanel } from "@/features/global/ui-classes";

export default function DailySalesChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(-12);
  const peak = Math.max(0, ...points.map((row) => Number(row.revenue)));
  const max = Math.max(1, peak);

  return (
    <section className={chartPanel}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base">Omzet harian</h2>
        {points.length > 0 && <p className="mb-0 text-sm text-muted">Tertinggi {rupiah(peak)}</p>}
      </div>
      {points.length ? (
        <ul className="flex h-44 gap-1 border-b border-divider sm:gap-2" aria-label="Omzet per tanggal">
          {points.map((row) => {
            const date = String(row.date);
            const revenue = Number(row.revenue);
            const label = `${formatDate(date)}: ${rupiah(revenue)}`;
            return (
              <li key={date} className="flex min-w-0 flex-1 flex-col items-center gap-1" title={label}>
                <span className="sr-only">{label}</span>
                <div className="flex w-full flex-1 items-end justify-center" aria-hidden="true">
                  <div
                    className={`w-full max-w-9 rounded-t-sm ${revenue === peak && peak > 0 ? "bg-chart-progress" : "bg-chart-bar"}`}
                    style={{ height: `${revenue / max * 100}%` }}
                  />
                </div>
                <span aria-hidden="true" className="w-full text-center text-xs tabular-nums text-chart-label">
                  {date.slice(8)}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mb-0 py-5 text-sm text-muted">Belum ada penjualan pada periode ini.</p>
      )}
    </section>
  );
}
