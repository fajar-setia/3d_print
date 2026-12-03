import { formatDate, rupiah } from "../format";
import type { Row } from "../types";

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
    <section className="card panel chart-panel">
      <h2>Tren mingguan</h2>
      {points.length ? (
        <>
          <div className="weekly-chart">
            <svg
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
              <line x1="8" y1="88" x2="92" y2="88" className="chart-axis" />
              <polyline points={line} className="chart-line" />
              {coordinates.map((point, index) => (
                <circle
                  key={String(points[index].week_start)}
                  cx={point.x}
                  cy={point.y}
                  r="1.5"
                  className="chart-dot"
                />
              ))}
            </svg>
          </div>
          <div className="weekly-labels">
            <span>{formatDate(points[0].week_start)}</span>
            <span>{formatDate(points[points.length - 1].week_start)}</span>
          </div>
          <p className="chart-caption">Puncak {rupiah(peak)} per minggu</p>
        </>
      ) : (
        <p className="empty-small">
          Belum ada penjualan mingguan pada periode ini.
        </p>
      )}
    </section>
  );
}
