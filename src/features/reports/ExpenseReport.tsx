import { formatDate, rupiah } from "@/features/global/format";
import type { Row } from "@/features/global/types";
import { dataTable, emptySmall, panel, panelTitle, tableCell, tableHeading } from "@/features/global/ui-classes";

export default function ExpenseReport({ rows }: { rows: Row[] }) {
  const total = rows.reduce((sum, row) => sum + Number(row.amount), 0);

  return (
    <section className={panel}>
      <h2 className={panelTitle}>Pengeluaran tercatat</h2>
      <p className="text-sm text-muted">
        Total pengeluaran periode ini <strong className="text-ink">{rupiah(total)}</strong>
      </p>
      {rows.length ? (
        <div className="overflow-auto">
          <table className={dataTable}>
            <thead>
              <tr>
                <th scope="col" className={tableHeading}>Tanggal</th>
                <th scope="col" className={tableHeading}>Pengeluaran</th>
                <th scope="col" className={tableHeading}>Kategori</th>
                <th scope="col" className={tableHeading}>Nominal</th>
                <th scope="col" className={tableHeading}>Perhitungan laba</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={String(row.id)}>
                  <td className={`${tableCell} whitespace-nowrap`}>{formatDate(row.date)}</td>
                  <td className={tableCell}>{String(row.description)}</td>
                  <td className={tableCell}>{String(row.category_name ?? "—")}</td>
                  <td className={`${tableCell} whitespace-nowrap`}>{rupiah(row.amount)}</td>
                  <td className={tableCell}>
                    {row.sale_order_status === "cancelled"
                      ? "Transaksi dibatalkan"
                      : Number(row.included_in_item_cost)
                        ? "Sudah masuk HPP"
                        : "Dihitung sebagai pengeluaran"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={`${emptySmall} mb-0`}>Belum ada pengeluaran pada periode ini.</p>
      )}
    </section>
  );
}
