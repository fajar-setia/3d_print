import { panelTitle, chartPanel, emptySmall } from "@/features/global/ui-classes";
import type { Row } from "@/features/global/types";

export default function TopProductsChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(0, 5),
    max = Math.max(1, ...points.map((row) => Number(row.quantity) || 0));
  return (
    <section className={chartPanel}>
      <h2 className={panelTitle}>Produk terlaris</h2>
      {points.length ? (
        <ol className="grid list-none gap-[17px]">
          {points.map((row, index) => (
            <li className="min-w-0" key={String(row.product_id ?? row.name)}>
              <div className="mb-2 flex items-center gap-2.5 text-[0.86rem] compact:gap-[7px]">
                <span className="grid size-[26px] place-items-center rounded-lg bg-highlight font-extrabold text-rank">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate">{String(row.name)}</span>
                <strong className="text-[0.76rem] whitespace-nowrap text-chart-value">{String(row.quantity)} terjual</strong>
              </div>
              <div
                className="ml-9 h-[7px] overflow-hidden rounded-full bg-chart-track compact:ml-[33px]"
                role="img"
                aria-label={`${String(row.name)}: ${String(row.quantity)} terjual`}
              >
                <span className="block h-full rounded-[inherit] bg-chart-progress motion-safe:origin-left motion-safe:animate-chart-grow"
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
        <p className={`${emptySmall} mb-0`}>Belum ada produk terjual.</p>
      )}
    </section>
  );
}
