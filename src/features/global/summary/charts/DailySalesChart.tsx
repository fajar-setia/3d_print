import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import { ArrowUpRight } from "lucide-react";

export default function DailySalesChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(-12);
  const revenues = points.map((row) => Number(row.revenue) || 0);
  const max = Math.max(1, ...revenues);
  const peakIndex = revenues.indexOf(Math.max(...revenues));

  return (
    <section className="rounded-3xl bg-white p-6 shadow-2xs">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#1E1F26]">Aktivitas Penjualan Harian</h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
            <span className="inline-flex items-center gap-0.5 rounded-md bg-[#F4FCE3] px-1.5 py-0.5 font-bold text-[#5C8D00]">
              <ArrowUpRight size={13} /> Puncak
            </span>
            <span>{rupiah(Math.max(0, ...revenues))} dalam 1 hari</span>
          </p>
        </div>

        <span className="rounded-full border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-600">
          {points.length} hari terakhir
        </span>
      </div>

      {points.length ? (
        <div
          className="relative flex h-52 items-end justify-between gap-2 border-b border-dashed border-gray-200 px-2 pt-10 pb-2"
          role="list"
          aria-label="Omzet per hari"
        >
          {points.map((row, index) => {
            const val = Number(row.revenue) || 0;
            const heightPct = Math.max(8, (val / max) * 100);
            const isPeak = index === peakIndex && val > 0;

            return (
              <div
                className="group relative flex h-full flex-1 flex-col items-center justify-end"
                role="listitem"
                key={String(row.date)}
                aria-label={`${formatDate(row.date)}: ${rupiah(row.revenue)}`}
              >
                {/* Tooltip Gelap Ala Referensi */}
                <div
                  className={`pointer-events-none absolute -top-9 z-10 whitespace-nowrap rounded-xl bg-[#1E1F26] px-2.5 py-1.5 text-[10px] font-medium text-white shadow-md transition-opacity ${
                    isPeak ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <span className="block font-bold text-[#CEF17B]">
                    {rupiah(val)}
                  </span>
                  <span className="text-[9px] text-gray-300">
                    {formatDate(row.date)}
                  </span>
                </div>

                {/* Batang Vertikal Ramping */}
                <div
                  className={`w-2 rounded-full transition-all duration-300 sm:w-2.5 ${
                    isPeak
                      ? "bg-[#CEF17B] ring-4 ring-[#CEF17B]/25"
                      : "bg-[#1E1F26] group-hover:bg-[#6B5CE7]"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />

                <small className="mt-3 text-[10px] font-medium text-gray-400">
                  {String(row.date).slice(8, 10)}
                </small>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-gray-400">
          Belum ada penjualan pada periode ini.
        </p>
      )}
    </section>
  );
}