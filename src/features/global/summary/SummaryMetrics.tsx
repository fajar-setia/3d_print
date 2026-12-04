import { rupiah } from "../format";
import type { Summary } from "./types";

export default function SummaryMetrics({ summary }: { summary: Summary }) {
  const metrics = [
    { label: "Omzet", value: summary.revenue },
    { label: "Biaya produksi", value: summary.production_cost },
    { label: "Pengeluaran", value: summary.expense_total },
    { label: "Estimasi laba", value: summary.estimated_profit },
  ];

  return (
    <dl aria-label="Ringkasan keuangan periode ini" className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-panel-border bg-divider lg:grid-cols-4">
      {metrics.map(({ label, value }, index) => (
        <div key={label} className={`min-w-0 p-4 ${index === 0 ? "bg-metric-emphasis" : "bg-surface"}`}>
          <dt className="mb-1 text-sm font-medium text-metric-label">{label}</dt>
          <dd className={`text-base font-bold tracking-tight tabular-nums wrap-anywhere sm:text-lg ${value < 0 ? "text-metric-negative" : "text-ink"}`}>
            {rupiah(value)}
          </dd>
          {index === 0 && <dd className="mt-1 text-xs text-muted">{summary.transaction_count} transaksi</dd>}
        </div>
      ))}
    </dl>
  );
}
