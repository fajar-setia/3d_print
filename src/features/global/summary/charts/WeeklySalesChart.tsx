import { panelTitle, chartPanel, emptySmall } from "@/features/global/ui-classes";
import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";

export default function WeeklySalesChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(-8),
    peak = Math.max(0, ...points.map((row) => Number(row.revenue) || 0)),
    max = Math.max(1, peak);
  const coordinates = points.map((row, index) => ({
    x: points.length === 1 ? 50 : 8 + (index * 84) / (points.length - 1),
    y: 88 - ((Number(row.revenue) || 0) / max) * 72,
  }));
  const line = coordinates.map((point) => `${point.x},${point.y}`).join(" ");
  return (
    <section className={`${chartPanel} mb-5`}>
      <h2 className={panelTitle}>Tren mingguan</h2>
      {points.length ? (
        <>
          <div className="h-[180px] w-full overflow-hidden compact:h-[150px]">
            <svg
              className="block size-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label={points
                .map(
                  (row) =>
                    `${formatDate(row.week_start)}: ${rupiah(row.revenue)}`,
                )
                .join("; ")}
            >
              <line x1="8" y1="88" x2="92" y2="88" className="stroke-panel-border stroke-[0.7]" />
              <polyline points={line} className="fill-none stroke-primary stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round] [vector-effect:non-scaling-stroke] motion-safe:[stroke-dasharray:500] motion-safe:[stroke-dashoffset:500] motion-safe:animate-chart-draw" />
              {coordinates.map((point, index) => (
                <circle
                  key={String(points[index].week_start)}
                  cx={point.x}
                  cy={point.y}
                  r="1.5"
                  className="fill-primary stroke-surface stroke-1 [vector-effect:non-scaling-stroke]"
                />
              ))}
            </svg>
          </div>
          <div className="flex justify-between gap-3 text-[0.75rem] text-chart-label">
            <span>{formatDate(points[0].week_start)}</span>
            <span>{formatDate(points[points.length - 1].week_start)}</span>
          </div>
          <p className="mt-3.5 mb-0 text-[0.78rem] font-bold text-eyebrow">Puncak {rupiah(peak)} per minggu</p>
        </>
      ) : (
        <p className={`${emptySmall} mb-0`}>
          Belum ada penjualan mingguan pada periode ini.
        </p>
      )}
    </section>
  );
}
