import { Search, ReceiptText, ChevronDown } from "lucide-react";
import { formatDate, rupiah } from "@/features/global/format";
import type { SalesStore } from "./use-sales";

const PAYMENT_STYLES: Record<string, string> = {
  paid: "bg-[#EBF9F1] text-[#1E9E63] border-[#1E9E63]/20",
  partial: "bg-[#FFF3E8] text-[#E67E22] border-[#E67E22]/20",
  unpaid: "bg-rose-50 text-rose-600 border-rose-200",
};

const ORDER_STYLES: Record<string, string> = {
  completed: "bg-[#F4FCE3] text-[#5C8D00] border-[#5C8D00]/20",
  processing: "bg-[#FFF3E8] text-[#E67E22] border-[#E67E22]/20",
  new: "bg-[#F1EEFF] text-[#6B5CE7] border-[#6B5CE7]/20",
  cancelled: "bg-gray-100 text-gray-500 border-gray-200",
};

export default function SalesSection({ store }: { store: SalesStore }) {
  const { filtered, loading, query, setQuery, updateSale } = store;

  return (
    <section className="rounded-3xl bg-white p-5 shadow-2xs sm:p-6">
      {/* Toolbar Pencarian & Penghitung Transaksi */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
          />
          <input
            className="w-full rounded-full border border-transparent bg-[#F6F7FB] py-2.5 pr-4 pl-10 text-xs font-medium text-[#1E1F26] placeholder:text-gray-400 outline-none transition focus:border-[#1E1F26] focus:bg-white"
            aria-label="Cari penjualan"
            placeholder="Cari nomor invoice atau pelanggan…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CEF17B] px-3.5 py-1.5 text-xs font-bold text-[#1E1F26]">
            {filtered.length} transaksi
          </span>
        </div>
      </div>

      {/* Tabel Data Modern */}
      {filtered.length ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                <th className="py-3 pr-4 pl-2">Nomor</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Pembayaran</th>
                <th className="py-3 pr-2 pl-4">Pesanan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filtered.map((r) => {
                const payStatus = String(r.payment_status);
                const ordStatus = String(r.order_status);

                return (
                  <tr
                    key={String(r.id)}
                    className="group transition-colors hover:bg-[#F6F7FB]/70"
                  >
                    {/* Nomor Invoice */}
                    <td className="py-3.5 pr-4 pl-2 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#F6F7FB] text-[#1E1F26] transition group-hover:bg-[#CEF17B]">
                          <ReceiptText size={15} />
                        </span>
                        <strong className="text-xs font-bold text-[#1E1F26]">
                          {String(r.number)}
                        </strong>
                      </div>
                    </td>

                    {/* Tanggal */}
                    <td className="px-4 py-3.5 text-xs font-medium whitespace-nowrap text-gray-500">
                      {formatDate(r.date)}
                    </td>

                    {/* Pelanggan */}
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#1E1F26]">
                      {String(r.customer_name || "Pelanggan Umum")}
                    </td>

                    {/* Total */}
                    <td className="px-4 py-3.5 text-xs font-extrabold whitespace-nowrap tabular-nums text-[#1E1F26]">
                      {rupiah(r.total)}
                    </td>

                    {/* Status Pembayaran (Pill Select) */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="relative inline-block">
                        <select
                          aria-label={"Status pembayaran " + r.number}
                          value={payStatus}
                          onChange={(e) =>
                            updateSale(r, "payment_status", e.target.value)
                          }
                          className={`cursor-pointer appearance-none rounded-full border py-1.5 pr-7 pl-3 text-xs font-bold outline-none transition hover:brightness-95 ${
                            PAYMENT_STYLES[payStatus] ??
                            "border-gray-200 bg-gray-100 text-gray-700"
                          }`}
                        >
                          {[
                            ["unpaid", "Belum dibayar"],
                            ["partial", "Sebagian"],
                            ["paid", "Lunas"],
                          ].map(([v, l]) => (
                            <option key={v} value={v} className="bg-white text-[#1E1F26]">
                              {l}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={13}
                          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 opacity-70"
                        />
                      </div>
                    </td>

                    {/* Status Pesanan (Pill Select) */}
                    <td className="py-3.5 pr-2 pl-4 whitespace-nowrap">
                      <div className="relative inline-block">
                        <select
                          aria-label={"Status pesanan " + r.number}
                          value={ordStatus}
                          onChange={(e) =>
                            updateSale(r, "order_status", e.target.value)
                          }
                          className={`cursor-pointer appearance-none rounded-full border py-1.5 pr-7 pl-3 text-xs font-bold outline-none transition hover:brightness-95 ${
                            ORDER_STYLES[ordStatus] ??
                            "border-gray-200 bg-gray-100 text-gray-700"
                          }`}
                        >
                          {[
                            ["new", "Baru"],
                            ["processing", "Diproses"],
                            ["completed", "Selesai"],
                            ["cancelled", "Dibatalkan"],
                          ].map(([v, l]) => (
                            <option key={v} value={v} className="bg-white text-[#1E1F26]">
                              {l}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={13}
                          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 opacity-70"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#F6F7FB] px-5 py-14 text-center">
          <p className="mb-1 text-sm font-bold text-[#1E1F26]">
            {loading ? "Memuat data penjualan…" : "Belum ada transaksi penjualan"}
          </p>
          {!loading && (
            <p className="mb-0 text-xs text-gray-400">
              Transaksi baru yang dibuat akan otomatis muncul di daftar ini.
            </p>
          )}
        </div>
      )}
    </section>
  );
}