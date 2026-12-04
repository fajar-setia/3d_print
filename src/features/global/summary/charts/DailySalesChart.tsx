import { panelTitle, chartPanel, emptySmall } from "@/features/global/ui-classes";
import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";

export default function DailySalesChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(-12),
    max = Math.max(1, ...points.map((row) => Number(row.revenue) || 0));
  return (
    <section className={chartPanel}>
      <h2 className={panelTitle}>Penjualan harian</h2>
      {points.length ? (
        <div className="flex h-[220px] items-end gap-2 overflow-x-auto overflow-y-hidden px-0.5 pt-3 compact:gap-1" role="list" aria-label="Omzet per hari">
          {points.map((row, index) => (
            <div
              className="flex h-full min-w-[17px] flex-1 flex-col items-center justify-end"
              role="listitem"
              key={String(row.date)}
              aria-label={`${formatDate(row.date)}: ${rupiah(row.revenue)}`}
            >
              <div
                className="w-full max-w-[38px] rounded-t-[5px] bg-[linear-gradient(var(--color-chart-bar),var(--color-primary))] motion-safe:origin-bottom motion-safe:animate-chart-rise"
                style={{
                  height: `${Math.max(5, ((Number(row.revenue) || 0) / max) * 100)}%`,
                  animationDelay: `${index * 45}ms`,
                }}
              />
              <small className="mt-2 max-w-full overflow-hidden text-[0.62rem] whitespace-nowrap text-chart-label">{String(row.date).slice(5)}</small>
            </div>
          ))}
        </div>
      ) : (
        <p className={`${emptySmall} mb-0`}>Belum ada penjualan pada periode ini.</p>
      )}
    </section>
  );
}
