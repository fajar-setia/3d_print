"use client";

import PageFeedback from "@/features/global/PageFeedback";
import PageHeading from "@/features/global/PageHeading";
import SummarySection from "@/features/global/summary/SummarySection";
import { useSummary } from "@/features/global/summary/use-summary";

export default function DashboardPage() {
  const store = useSummary();
  return (
    <>
      <PageHeading title="Dashboard" description="Ringkasan aktivitas bisnis Anda." />
      <PageFeedback error={store.error} />
      <SummarySection
        store={store}
        salesTitle="Transaksi terbaru"
        sales={store.summary?.recent_sales ?? []}
      />
    </>
  );
}
