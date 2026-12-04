"use client";

import { primaryButton } from "@/features/global/ui-classes";
import { Plus } from "lucide-react";
import PageFeedback from "@/features/global/PageFeedback";
import PageHeading from "@/features/global/PageHeading";
import SaleModal from "./SaleModal";
import SalesSection from "./SalesSection";
import { useSales } from "./use-sales";

export default function SalesPage() {
  const store = useSales();

  return (
    <>
      <PageHeading title="Transaksi Penjualan" description="Catat pesanan dan pantau status pembayarannya.">
        <button className={`${primaryButton} mobile:whitespace-normal compact:justify-self-start`} onClick={store.beginSale}>
          <Plus size={18} />
          Catat Penjualan
        </button>
      </PageHeading>
      <PageFeedback error={store.error} notice={store.notice} />
      <SalesSection store={store} />
      {store.editing && <SaleModal store={store} />}
    </>
  );
}
