import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import { chartPanel } from "@/features/global/ui-classes";

export default function DashboardWeeklyChart({ rows }: { rows: Row[] }) {
  const weeks = rows.slice(-8);
  const peak = Math.max(0, ...weeks.map((week) => Number(week.revenue) || 0));

  return (
    <section className={chartPanel} aria-labelledby="dashboard-weekly-title">
      <h2 id="dashboard-weekly-title" className="mb-3 text-base">Omzet mingguan</h2>
      {weeks.length ? (
        <ol className="space-y-3">
          {weeks.map((week) => {
            const revenue = Number(week.revenue) || 0;
            return (
              <li key={String(week.week_start)}>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <time dateTime={String(week.week_start)} className="shrink-0 text-chart-label">{formatDate(week.week_start)}</time>
                  <strong className="text-right font-semibold tabular-nums wrap-anywhere">{rupiah(revenue)}</strong>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-chart-track" aria-hidden="true">
                  <div
                    className={`h-full origin-left rounded-full motion-safe:animate-dashboard-comparison ${revenue === peak ? "bg-dashboard-trend" : "bg-dashboard-week-bar"}`}
                    style={{ width: `${peak > 0 ? Math.max(0, revenue / peak * 100) : 0}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mb-0 py-3 text-sm text-muted">Belum ada penjualan mingguan.</p>
      )}
    </section>
  );
}
