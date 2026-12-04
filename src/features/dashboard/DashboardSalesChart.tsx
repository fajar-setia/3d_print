"use client";

import { useState } from "react";
import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import { card } from "@/features/global/ui-classes";

const axisNumber = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export default function DashboardSalesChart({ rows }: { rows: Row[] }) {
  const [selectedDate, setSelectedDate] = useState<string>();
  const points = rows.slice(-12).map((row) => ({
    date: String(row.date),
    revenue: Math.max(0, Number(row.revenue) || 0),
  }));
  const selected = points.find((point) => point.date === selectedDate) ?? points.at(-1);
  const maximum = Math.max(0, ...points.map((point) => point.revenue));
  const half = Math.max(1, maximum / 2);
  const step = 10 ** Math.floor(Math.log10(half));
  const ceiling = Math.ceil(half / step) * step * 2;

  const coordinates = points.map((point, index) =>
    `${((index + 0.5) / points.length) * 100},${100 - (point.revenue / ceiling) * 100}`,
  );
  const line = coordinates.join(" ");
  const month = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "Asia/Jakarta" });

  return (
    <section className={`${card} min-w-0 p-4 sm:p-6`} aria-labelledby="dashboard-daily-title">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <h2 id="dashboard-daily-title" className="text-lg tracking-tight">Omzet harian</h2>
        {selected && (
          <div aria-live="polite" aria-atomic="true" className="min-w-0 text-right">
            <time dateTime={selected.date} className="block text-xs text-muted">{formatDate(selected.date)}</time>
            <strong key={selected.date} className="block text-xl font-semibold tracking-tight tabular-nums wrap-anywhere text-dashboard-trend motion-safe:animate-dashboard-settle">
              {rupiah(selected.revenue)}
            </strong>
          </div>
        )}
      </div>

      {selected ? (
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
          <div className="relative h-40 text-right text-xs tabular-nums text-chart-label sm:h-44" aria-hidden="true">
            <span className="block -translate-y-1/2">{axisNumber.format(ceiling)}</span>
            <span className="absolute top-1/2 right-0 -translate-y-1/2">{axisNumber.format(ceiling / 2)}</span>
            <span className="absolute right-0 bottom-0 translate-y-1/2">0</span>
          </div>
          <div dir="rtl" className="min-w-0 overflow-x-auto">
            <div dir="ltr" className="relative w-full" style={{ minWidth: points.length * 44 }}>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-40 border-y border-divider sm:h-44" aria-hidden="true">
                <div className="absolute inset-x-0 top-1/2 border-t border-divider" />
                {points.length > 1 && (
                  <svg className="absolute inset-0 size-full overflow-visible motion-safe:animate-dashboard-settle" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <polygon points={`${50 / points.length},100 ${line} ${100 - 50 / points.length},100`} className="fill-dashboard-trend-fill" />
                    <polyline points={line} fill="none" className="stroke-dashboard-trend" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
              </div>
              <ul className="relative flex" aria-label="Pilih tanggal untuk melihat omzet dalam rupiah">
                {points.map((point, index) => {
                  const active = point.date === selected.date;
                  const showMonth = index === 0 || point.date.slice(0, 7) !== points[index - 1].date.slice(0, 7);
                  return (
                    <li key={point.date} className="min-w-11 flex-1">
                      <button
                        type="button"
                        className="group block w-full min-w-11 rounded-md focus-visible:-outline-offset-2 focus-visible:outline-dashboard-trend"
                        aria-pressed={active}
                        aria-label={`${formatDate(point.date)}, ${rupiah(point.revenue)}`}
                        onClick={() => setSelectedDate(point.date)}
                      >
                        <span className="relative block h-40 sm:h-44" aria-hidden="true">
                          <span className={`absolute inset-y-0 left-1/2 border-l border-dashed border-dashboard-trend/40 ${active ? "" : "hidden group-hover:block group-focus-visible:block"}`} />
                          <span
                            className={`absolute left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-surface bg-dashboard-trend ${active ? "size-3 ring-2 ring-dashboard-trend/30" : "size-2"}`}
                            style={{ bottom: `${point.revenue / ceiling * 100}%` }}
                          />
                        </span>
                        <span aria-hidden="true" className={`block min-h-11 pt-3 text-xs tabular-nums ${active ? "font-bold text-dashboard-trend underline underline-offset-4" : "text-chart-label"}`}>
                          {point.date.slice(8)}
                          {showMonth && <span className="block text-[11px]">{month.format(new Date(point.date + "T12:00:00+07:00"))}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <p className="mb-0 border-t border-divider py-6 text-sm text-muted">Belum ada penjualan pada periode ini.</p>
      )}
    </section>
  );
}
