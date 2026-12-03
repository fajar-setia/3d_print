import type { Row } from "../types";

export default function TopProductsChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(0, 5),
    max = Math.max(1, ...points.map((row) => Number(row.quantity) || 0));
  return (
    <section className="card panel chart-panel">
      <h2>Produk terlaris</h2>
      {points.length ? (
        <ol className="product-chart">
          {points.map((row, index) => (
            <li key={String(row.product_id ?? row.name)}>
              <div className="product-chart-label">
                <span className="rank">{index + 1}</span>
                <span className="product-name">{String(row.name)}</span>
                <strong>{String(row.quantity)} terjual</strong>
              </div>
              <div
                className="product-track"
                role="img"
                aria-label={`${String(row.name)}: ${String(row.quantity)} terjual`}
              >
                <span
                  style={{
                    width: `${Math.max(3, ((Number(row.quantity) || 0) / max) * 100)}%`,
                    animationDelay: `${index * 60}ms`,
                  }}
                />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty-small">Belum ada produk terjual.</p>
      )}
    </section>
  );
}
