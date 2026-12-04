import type { ReactNode } from "react";
import SummaryMetrics from "./SummaryMetrics";
import DailySalesChart from "./charts/DailySalesChart";
import TopProductsChart from "./charts/TopProductsChart";
import WeeklySalesChart from "./charts/WeeklySalesChart";
import { formatDate, rupiah, statusLabel, today } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import type { SummaryStore } from "./use-summary";
import { Calendar, ReceiptText, Plus } from "lucide-react";

const ROW_ICON_COLORS = [
  "bg-[#F1EEFF] text-[#6B5CE7]",
  "bg-[#EBF9F1] text-[#1E9E63]",
  "bg-[#FFF3E8] text-[#E67E22]",
  "bg-[#F4FCE3] text-[#5C8D00]",
];

export default function SummarySection({
  store,
  salesTitle,
  sales,
  toolbar,
  rightTopSlot,
  children,
}: {
  store: SummaryStore;
  salesTitle: string;
  sales: Row[];
  toolbar?: ReactNode;
  rightTopSlot?: ReactNode;
  children?: ReactNode;
}) {
  const { summary, loading, period, setPeriod } = store;

  return (
    <>
      {/* Filter Bar Bergaya Pill Bersih */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl bg-[#F6F7FB] px-3 py-1.5 text-xs font-medium text-gray-600">
            <Calendar size={14} className="text-gray-400" />
            <input
              className="bg-transparent font-semibold text-[#1E1F26] outline-none"
              type="date"
              value={period.from}
              onChange={(e) => setPeriod({ ...period, from: e.target.value })}
            />
            <span className="text-gray-400">—</span>
            <input
              className="bg-transparent font-semibold text-[#1E1F26] outline-none"
              type="date"
              value={period.to}
              onChange={(e) => setPeriod({ ...period, to: e.target.value })}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {
              label: "Hari ini",
              action: () => setPeriod({ from: today(), to: today() }),
            },
            {
              label: "7 hari",
              action: () => {
                const d = new Date();
                d.setDate(d.getDate() - 6);
                setPeriod({ from: d.toISOString().slice(0, 10), to: today() });
              },
            },
            {
              label: "Minggu ini",
              action: () => {
                const d = new Date(today() + "T12:00:00+07:00");
                const day = (d.getUTCDay() + 6) % 7;
                d.setUTCDate(d.getUTCDate() - day);
                setPeriod({ from: d.toISOString().slice(0, 10), to: today() });
              },
            },
            {
              label: "Bulan ini",
              action: () =>
                setPeriod({ from: today().slice(0, 8) + "01", to: today() }),
            },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.action}
              className="rounded-full bg-[#F6F7FB] px-3.5 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-[#CEF17B] hover:text-[#1E1F26]"
            >
              {btn.label}
            </button>
          ))}
          {toolbar}
        </div>
      </div>

      {loading && !summary ? (
        <div className="rounded-3xl bg-white p-8 text-center text-sm text-gray-500">
          Memuat laporan studio...
        </div>
      ) : summary ? (
        /* Grid Utama 2 Kolom ala Eduplex */
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
          {/* KOLOM KIRI: Metrik Keuangan, Grafik Aktivitas Harian, & Transaksi Terbaru */}
          <div className="min-w-0 space-y-6">
            <SummaryMetrics summary={summary} />

            <DailySalesChart rows={summary.daily_sales ?? []} />

            {/* Daftar Transaksi Terbaru (Gaya "Course You're Taking") */}
            <section>
              <div className="mb-3.5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#1E1F26]">{salesTitle}</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-600 shadow-2xs">
                  {sales.length} order
                </span>
              </div>

              {sales.length ? (
                <div className="space-y-3">
                  {sales.map((r, i) => {
                    const isCancelled = r.order_status === "cancelled";
                    return (
                      <div
                        key={i}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-2xs transition hover:shadow-sm"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <div
                            className={`grid size-11 shrink-0 place-items-center rounded-xl ${
                              ROW_ICON_COLORS[i % ROW_ICON_COLORS.length]
                            }`}
                          >
                            <ReceiptText size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#1E1F26]">
                              {String(r.customer_name || "Pelanggan Umum")}
                            </p>
                            <p className="text-xs text-gray-400">
                              #{String(r.number)} • {formatDate(r.date)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 sm:gap-8">
                          <div className="text-right tabular-nums">
                            <span className="block text-[11px] text-gray-400">Total</span>
                            <span className="text-sm font-bold text-[#1E1F26]">
                              {rupiah(r.total)}
                            </span>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isCancelled
                                ? "bg-rose-50 text-rose-600"
                                : "bg-[#EBF9F1] text-[#1E9E63]"
                            }`}
                          >
                            {statusLabel(String(r.order_status))}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-400">
                  Belum ada transaksi pada periode ini.
                </div>
              )}
            </section>
            {children}
          </div>

          {/* KOLOM KANAN: Stok Filament, Tren Mingguan, & Produk Terlaris */}
          <aside className="space-y-6">
            {rightTopSlot}
            <WeeklySalesChart rows={summary.weekly_sales ?? []} />
            <TopProductsChart rows={summary.top_products ?? []} />
          </aside>
        </div>
      ) : null}
    </>
  );
}