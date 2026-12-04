import type { Row } from "@/features/global/types";
import { Box } from "lucide-react";

const BADGE_STYLES = [
  "bg-[#CEF17B] text-[#1E1F26]",
  "bg-[#F1EEFF] text-[#6B5CE7]",
  "bg-[#FFF3E8] text-[#E67E22]",
  "bg-[#EBF9F1] text-[#1E9E63]",
  "bg-gray-100 text-gray-700",
];

export default function TopProductsChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(0, 5);
  const max = Math.max(1, ...points.map((row) => Number(row.quantity) || 0));

  return (
    <section className="rounded-3xl bg-white p-5 shadow-2xs">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-[#1E1F26]">Produk Terlaris</h2>
        <span className="grid size-6 place-items-center rounded-full bg-[#CEF17B] text-xs font-bold text-[#1E1F26]">
          {points.length}
        </span>
      </div>

      {points.length ? (
        <ol className="space-y-3">
          {points.map((row, index) => {
            const qty = Number(row.quantity) || 0;
            const pct = Math.max(6, (qty / max) * 100);

            return (
              <li
                key={String(row.product_id ?? row.name)}
                className="rounded-2xl bg-[#F6F7FB] p-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${
                      BADGE_STYLES[index % BADGE_STYLES.length]
                    }`}
                  >
                    #{index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[#1E1F26]">
                      {String(row.name)}
                    </p>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-[#1E1F26]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#1E1F26] shadow-2xs">
                    {qty} pcs
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="py-6 text-center text-xs text-gray-400">
          Belum ada produk terjual.
        </p>
      )}
    </section>
  );
}