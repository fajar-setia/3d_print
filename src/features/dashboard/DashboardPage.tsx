"use client";

import Link from "next/link";
import DashboardMetrics from "./DashboardMetrics";
import DashboardSalesChart from "./DashboardSalesChart";
import DashboardWeeklyChart from "./DashboardWeeklyChart";
import FilamentOverview from "./FilamentOverview";
import PageFeedback from "@/features/global/PageFeedback";
import SummarySection from "@/features/global/summary/SummarySection";
import { useSummary } from "@/features/global/summary/use-summary";
import { pageTitle, primaryButton } from "@/features/global/ui-classes";

export default function DashboardPage() {
  const store = useSummary();
  const summary = store.summary;
  const stock = summary?.filament_stock;

  return (
    <>
      <div className="mt-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className={pageTitle}>Ringkasan studio</h1>
        <Link href="/sales" className={primaryButton}>Lihat penjualan</Link>
      </div>
      <PageFeedback error={store.error} />
      <SummarySection
        store={store}
        salesTitle="Transaksi terbaru"
        sales={summary?.recent_sales ?? []}
        overview={summary && <DashboardMetrics summary={summary} />}
        dailyChart={summary && <DashboardSalesChart rows={summary.daily_sales ?? []} />}
        weeklyChart={summary && <DashboardWeeklyChart rows={summary.weekly_sales ?? []} />}
        rightTopSlot={stock ? <FilamentOverview stock={stock} /> : null}
      />
    </>
  );
}
