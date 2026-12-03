import { formatDate, rupiah } from "../format";
import type { Row } from "../types";

export default function DailySalesChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(-12),
    max = Math.max(1, ...points.map((row) => Number(row.revenue) || 0));
  return (
    <section className="card panel chart-panel">
      <h2>Penjualan harian</h2>
      {points.length ? (
        <div className="bars" role="list" aria-label="Omzet per hari">
          {points.map((row, index) => (
            <div
              className="bar-wrap"
              role="listitem"
              key={String(row.date)}
              aria-label={`${formatDate(row.date)}: ${rupiah(row.revenue)}`}
            >
              <div
                className="bar"
                style={{
                  height: `${Math.max(5, ((Number(row.revenue) || 0) / max) * 100)}%`,
                  animationDelay: `${index * 45}ms`,
                }}
              />
              <small>{String(row.date).slice(5)}</small>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-small">Belum ada penjualan pada periode ini.</p>
      )}
    </section>
  );
}
