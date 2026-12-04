import type { Row } from "@/features/global/types";
import { chartPanel } from "@/features/global/ui-classes";

export default function TopProductsChart({ rows }: { rows: Row[] }) {
  const products = rows.slice(0, 5);

  return (
    <section className={chartPanel}>
      <h2 className="mb-3 text-base">Produk terlaris</h2>
      {products.length ? (
        <ol className="divide-y divide-divider">
          {products.map((product) => (
            <li key={String(product.product_id ?? product.name)} className="flex items-baseline justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 wrap-anywhere">{String(product.name)}</span>
              <span className="shrink-0 tabular-nums text-muted">{Number(product.quantity).toLocaleString("id-ID")} unit</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mb-0 py-3 text-sm text-muted">Belum ada produk terjual.</p>
      )}
    </section>
  );
}
