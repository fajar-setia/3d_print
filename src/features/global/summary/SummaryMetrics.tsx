import { rupiah } from "../format";
import type { Summary } from "./types";
import { Wallet, ShoppingBag, Cpu, TrendingUp, Receipt } from "lucide-react";

export default function SummaryMetrics({ summary }: { summary: Summary }) {
  const cards = [
    {
      label: "Total Omzet",
      value: rupiah(summary.revenue),
      sub: `${summary.transaction_count} transaksi berhasil`,
      icon: Wallet,
      iconBg: "bg-[#CEF17B] text-[#1E1F26]",
      featured: true,
    },
    {
      label: "Estimasi Laba",
      value: rupiah(summary.estimated_profit),
      sub: summary.estimated_profit < 0 ? "Rugi bersih" : "Margin bersih",
      icon: TrendingUp,
      iconBg: "bg-[#EBF9F1] text-[#1E9E63]",
      negative: summary.estimated_profit < 0,
    },
    {
      label: "Biaya Produksi",
      value: rupiah(summary.production_cost),
      sub: "Filament & listrik",
      icon: Cpu,
      iconBg: "bg-[#FFF3E8] text-[#E67E22]",
    },
    {
      label: "Pengeluaran",
      value: rupiah(summary.expense_total),
      sub: "Operasional studio",
      icon: Receipt,
      iconBg: "bg-[#F1EEFF] text-[#6B5CE7]",
    },
  ];

  return (
    <section aria-label="Ringkasan keuangan periode ini">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex flex-col justify-between rounded-3xl bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div className="mb-3 flex items-center gap-3">
                <div
                  className={`grid size-10 shrink-0 place-items-center rounded-2xl ${item.iconBg}`}
                >
                  <Icon size={18} />
                </div>
                <span className="text-xs font-semibold text-gray-500">
                  {item.label}
                </span>
              </div>

              <div>
                <p
                  className={`text-lg font-extrabold tracking-tight tabular-nums wrap-anywhere ${
                    item.negative ? "text-rose-600" : "text-[#1E1F26]"
                  }`}
                >
                  {item.value}
                </p>
                <p className="mt-1 text-[11px] font-medium text-gray-400">
                  {item.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}