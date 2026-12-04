import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";

export default function WeeklySalesChart({ rows }: { rows: Row[] }) {
  const points = rows.slice(-8);
  const peak = Math.max(0, ...points.map((row) => Number(row.revenue) || 0));
  const max = Math.max(1, peak);

  const coordinates = points.map((row, index) => ({
    x: points.length === 1 ? 50 : 8 + (index * 84) / (points.length - 1),
    y: 84 - ((Number(row.revenue) || 0) / max) * 66,
  }));
  const line = coordinates.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <section className="rounded-3xl bg-white p-5 shadow-2xs">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-bold text-[#1E1F26]">Tren Mingguan</h2>
        <span className="rounded-full bg-[#F4FCE3] px-2.5 py-0.5 text-[11px] font-bold text-[#5C8D00]">
          {rupiah(peak)}
        </span>
      </div>
      <p className="mb-3 text-[11px] text-gray-400">Puncak omzet mingguan</p>

      {points.length ? (
        <>
          <div className="h-[130px] w-full overflow-hidden rounded-2xl bg-[#F6F7FB] p-2">
            <svg
              className="block size-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label={points
                .map(
                  (row) => `${formatDate(row.week_start)}: ${rupiah(row.revenue)}`
                )
                .join("; ")}
            >
              <line
                x1="8"
                y1="84"
                x2="92"
                y2="84"
                stroke="#E5E7EB"
                strokeWidth="0.8"
                strokeDasharray="2 2"
              />
              <polyline
                points={line}
                fill="none"
                stroke="#1E1F26"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {coordinates.map((point, index) => (
                <circle
                  key={String(points[index].week_start)}
                  cx={point.x}
                  cy={point.y}
                  r="2.8"
                  fill="#CEF17B"
                  stroke="#1E1F26"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          </div>
          <div className="mt-2.5 flex justify-between text-[11px] font-medium text-gray-400">
            <span>{formatDate(points[0].week_start)}</span>
            <span>{formatDate(points[points.length - 1].week_start)}</span>
          </div>
        </>
      ) : (
        <p className="py-6 text-center text-xs text-gray-400">
          Belum ada penjualan mingguan.
        </p>
      )}
    </section>
  );
}