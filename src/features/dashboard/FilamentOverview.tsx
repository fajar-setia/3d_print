import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Summary } from "@/features/global/summary/types";

export default function FilamentOverview({ stock }: { stock: Summary["filament_stock"] }) {
  const outOfStock = Math.max(0, stock.material_count - stock.in_stock);
  const availability = stock.material_count > 0
    ? stock.in_stock / stock.material_count * 100
    : 0;

  return (
    <section className="min-w-0 rounded-2xl bg-dashboard-stock p-4 text-dashboard-stock-ink motion-safe:animate-dashboard-settle sm:p-5" aria-labelledby="dashboard-stock-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="dashboard-stock-title" className="text-base">Stok filament</h2>
        <Link href="/materials" className="group inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-dashboard-stock-ready hover:underline focus-visible:outline-dashboard-stock-ready">
          Lihat stok <ArrowRight size={15} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </Link>
      </div>
      {stock.material_count > 0 && (
        <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-dashboard-stock-empty motion-safe:animate-dashboard-comparison" aria-hidden="true">
          <span className="bg-dashboard-stock-ready" style={{ width: `${availability}%` }} />
        </div>
      )}
      <dl className="mt-4 grid grid-cols-2 gap-3 tabular-nums">
        <div>
          <dt className="text-xs text-dashboard-stock-muted">Jenis tersedia</dt>
          <dd className="text-2xl font-bold text-dashboard-stock-ready">{stock.in_stock}</dd>
        </div>
        <div>
          <dt className="text-xs text-dashboard-stock-muted">Jenis habis</dt>
          <dd className="text-2xl font-bold text-dashboard-stock-empty">{outOfStock}</dd>
        </div>
      </dl>
    </section>
  );
}
