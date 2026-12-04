import { chartPanel } from "@/features/global/ui-classes";
import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";

export default function WeeklySalesChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(-8);
  const peak = Math.max(0, ...points.map((row) => Number(row.revenue) || 0));
  const max = Math.max(1, peak);

  const coordinates = points.map((row, index) => ({
    x: points.length === 1 ? 50 : 8 + (index * 84) / (points.length - 1),
    y: 84 - ((Number(row.revenue) || 0) / max) * 66,
  }));
  const line = coordinates.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <section className={chartPanel}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-bold text-ink">Omzet mingguan</h2>
        <span className="text-xs font-semibold tabular-nums text-muted">
          Puncak {rupiah(peak)}
        </span>
      </div>

      {points.length ? (
        <>
          <div className="h-[130px] w-full overflow-hidden rounded-2xl bg-control p-2">
            <svg
              className="block size-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label={points
                .map(
                  (row) => `${formatDate(row.week_start)}: ${rupiah(row.revenue)}`
                )
                .join("; ")}
            >
              <line
                x1="8"
                y1="84"
                x2="92"
                y2="84"
                className="stroke-divider"
                strokeWidth="0.8"
                strokeDasharray="2 2"
              />
              <polyline
                points={line}
                fill="none"
                className="stroke-chart-bar"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {coordinates.map((point, index) => (
                <circle
                  key={String(points[index].week_start)}
                  cx={point.x}
                  cy={point.y}
                  r="2.8"
                  className="fill-chart-progress stroke-chart-bar"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          </div>
          <div className="mt-2.5 flex justify-between text-[11px] font-medium text-muted">
            <span>{formatDate(points[0].week_start)}</span>
            <span>{formatDate(points[points.length - 1].week_start)}</span>
          </div>
        </>
      ) : (
        <p className="py-6 text-center text-xs text-muted">
          Belum ada penjualan mingguan.
        </p>
      )}
    </section>
  );
}
