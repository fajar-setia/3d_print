import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import type { Summary } from "@/features/global/summary/types";

export default function FilamentOverview({
  stock,
}: {
  stock: Summary["filament_stock"];
}) {
  const outOfStock = Math.max(0, stock.material_count - stock.in_stock);

  return (
    <section
      className="relative overflow-hidden rounded-3xl bg-[#1E1F26] p-5 text-white shadow-sm"
      aria-label="Ketersediaan filament"
    >
      {/* Aksen Dekoratif Latar Belakang */}
      <div className="pointer-events-none absolute -top-8 -right-8 size-32 rounded-full bg-[#CEF17B]/10 blur-xl" />

      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#CEF17B]">
          <Layers3 size={13} /> Inventaris Material
        </span>
        <span className="text-xs text-gray-400">
          {stock.material_count} jenis
        </span>
      </div>

      <h2 className="text-xl font-bold tracking-tight">Stok Filament</h2>
      <p className="mt-1 text-xs leading-relaxed text-gray-400">
        Pantau ketersediaan gulungan PLA, PETG, dan ABS sebelum memulai antrean cetak.
      </p>

      {/* Statistik Tersedia vs Habis */}
      <div className="my-4 grid grid-cols-2 gap-2.5 rounded-2xl bg-white/5 p-3 tabular-nums">
        <div>
          <span className="block text-[11px] text-gray-400">Tersedia</span>
          <span className="text-lg font-bold text-[#CEF17B]">
            {stock.in_stock} <small className="text-xs font-normal text-gray-300">roll</small>
          </span>
        </div>
        <div className="border-l border-white/10 pl-3">
          <span className="block text-[11px] text-gray-400">Habis</span>
          <span className="text-lg font-bold text-rose-400">
            {outOfStock} <small className="text-xs font-normal text-gray-300">roll</small>
          </span>
        </div>
      </div>

      <Link
        href="/materials"
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#CEF17B] px-4 py-2.5 text-xs font-bold text-[#1E1F26] transition hover:brightness-95"
      >
        Kelola Stok Filament <ArrowUpRight size={15} />
      </Link>
    </section>
  );
}