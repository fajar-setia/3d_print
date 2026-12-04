"use client";

import FilamentOverview from "./FilamentOverview";
import PageFeedback from "@/features/global/PageFeedback";
import SummarySection from "@/features/global/summary/SummarySection";
import { useSummary } from "@/features/global/summary/use-summary";
import { Search, Sparkles } from "lucide-react";

export default function DashboardPage() {
  const store = useSummary();
  const stock = store.summary?.filament_stock;

  return (
    <div className="min-h-screen bg-[#F6F7FB] p-4 text-[#1E1F26] sm:p-6 lg:p-8">
      {/* Header Atas ala Referensi */}
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#1E1F26] sm:text-[26px]">
            Ringkasan Studio 3D Print <span className="text-xl">👋</span>
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Pantau performa cetak, omzet, dan ketersediaan filament Anda.
          </p>
        </div>

        {/* Search & Status Pill */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={16}
              className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Cari transaksi atau produk..."
              className="w-full rounded-full border border-gray-200/80 bg-white py-2.5 pr-4 pl-10 text-xs font-medium text-[#1E1F26] shadow-2xs outline-none transition focus:border-[#1E1F26]"
            />
          </div>
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1E1F26] text-[#CEF17B] shadow-xs">
            <Sparkles size={18} />
          </div>
        </div>
      </header>

      <PageFeedback error={store.error} />

      {/* Konten Utama dengan Slot Sidebar Kanan untuk FilamentOverview */}
      <SummarySection
        store={store}
        salesTitle="Transaksi Terbaru"
        sales={store.summary?.recent_sales ?? []}
        rightTopSlot={stock ? <FilamentOverview stock={stock} /> : null}
      />
    </div>
  );
}