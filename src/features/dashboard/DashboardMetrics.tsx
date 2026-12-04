import { ChartNoAxesCombined, Layers3, ReceiptText, Wallet } from "lucide-react";
import { rupiah } from "@/features/global/format";
import type { Summary } from "@/features/global/summary/types";

export default function DashboardMetrics({ summary }: { summary: Summary }) {
  const metrics = [
    { label: "Omzet", value: summary.revenue, Icon: Wallet },
    { label: "Biaya produksi", value: summary.production_cost, Icon: Layers3 },
    { label: "Pengeluaran", value: summary.expense_total, Icon: ReceiptText },
    { label: "Estimasi laba", value: summary.estimated_profit, Icon: ChartNoAxesCombined },
  ];

  return (
    <dl aria-label="Ringkasan keuangan periode ini" className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {metrics.map(({ label, value, Icon }, index) => (
        <div key={label} className="min-w-0 rounded-xl border border-panel-border bg-surface p-3.5 motion-safe:animate-dashboard-settle sm:p-4">
          <dt className="flex items-center gap-2 text-xs font-semibold text-subtle sm:text-sm">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-control text-dashboard-trend">
              <Icon size={16} aria-hidden="true" />
            </span>
            <span>{label}</span>
          </dt>
          <dd className={`mt-3 text-base leading-tight font-bold tracking-tight tabular-nums wrap-anywhere sm:text-xl ${value < 0 ? "text-danger-ink" : "text-ink"}`}>
            {rupiah(value)}
          </dd>
          {index === 0 && <dd className="mt-1 text-xs text-muted">{summary.transaction_count} transaksi</dd>}
        </div>
      ))}
    </dl>
  );
}
