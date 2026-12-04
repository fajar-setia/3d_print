"use client";

import {
  secondaryButton,
  panelTitle,
  panel,
  emptySmall,
  dataTable,
  tableHeading,
  tableCell,
  fieldInput,
} from "@/features/global/ui-classes";
import ExpenseReport from "./ExpenseReport";
import { useState } from "react";
import { Download } from "lucide-react";
import { formatDate, rupiah } from "@/features/global/format";
import SummarySection from "@/features/global/summary/SummarySection";
import PageFeedback from "@/features/global/PageFeedback";
import PageHeading from "@/features/global/PageHeading";
import { useSummary } from "@/features/global/summary/use-summary";

export default function ReportsPage() {
  const [reportStatus, setReportStatus] = useState("all");
  const store = useSummary(reportStatus);
  const { summary, period, error } = store;
  const weeklySales = summary?.weekly_sales ?? [];

  return (
    <>
      <PageHeading title="Laporan Keuangan" description="Tinjau omzet, biaya produksi, dan pengeluaran per periode." />
      <PageFeedback error={error} />
      <SummarySection
        store={store}
        salesTitle="Data penjualan"
        sales={summary?.sales ?? []}
        toolbar={
          <>
            <label className="flex items-center gap-[7px] text-[0.8rem] font-bold text-period-label compact:w-full">
              Status pesanan
              <select
                className={fieldInput}
                value={reportStatus}
                onChange={(e) => setReportStatus(e.target.value)}
              >
                <option value="all">Semua aktif</option>
                <option value="new">Baru</option>
                <option value="processing">Diproses</option>
                <option value="completed">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </label>
            <a
              className={`${secondaryButton} ml-auto compact:ml-0`}
              href={`/api/reports/sales.csv?from=${period.from}&to=${period.to}&status=${reportStatus}`}
            >
              <Download size={17} />
              Ekspor CSV
            </a>
          </>
        }
      >
        <section className={panel}>
          <h2 className={panelTitle}>Penjualan mingguan</h2>
          <div className="overflow-auto">
            <table className={dataTable}>
              <thead>
                <tr>
                  <th className={tableHeading}>Minggu mulai</th>
                  <th className={tableHeading}>Omzet</th>
                </tr>
              </thead>
              <tbody>
                {weeklySales.map((w, i) => (
                  <tr key={i}>
                    <td className={tableCell}>{formatDate(w.week_start)}</td>
                    <td className={tableCell}>{rupiah(w.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!weeklySales.length && (
            <p className={emptySmall}>
              Belum ada penjualan mingguan.
            </p>
          )}
        </section>
        <section className={panel}>
          <h2 className={panelTitle}>Penjualan lunas</h2>
          <p className="mb-2 text-xl font-bold">{rupiah(summary?.paid_sales_total)}</p>
          <p className="mb-0 text-sm text-muted">
            Total transaksi berstatus lunas berdasarkan tanggal transaksi dan filter status pesanan.
          </p>
        </section>
        <ExpenseReport rows={summary?.recorded_expenses ?? []} />
        <p className="text-[0.8rem] leading-relaxed text-muted">
          Omzet mengikuti tanggal transaksi dan mencakup transaksi yang belum lunas.
          {" "}Estimasi laba = omzet penjualan pada periode ini − biaya
          produksi item penjualan tersebut − pengeluaran bertanggal
          dalam periode ini yang belum termasuk biaya item.
          Transaksi batal tidak masuk omzet; pengeluaran terkait
          transaksi batal juga dikecualikan dari laba.
        </p>
      </SummarySection>
    </>
  );
}
