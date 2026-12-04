import {
  primaryButton,
  secondaryButton,
  iconButton,
  eyebrow,
  fieldLabel,
  fieldInput,
  formGrid,
  formActions,
  modalBackdrop,
  modal,
  modalHeader,
  modalTitle,
} from "@/features/global/ui-classes";
import { Plus, Save, Trash2, X } from "lucide-react";
import { rupiah } from "@/features/global/format";
import type { SalesStore } from "./use-sales";

export default function SaleModal({ store }: { store: SalesStore }) {
  const {
    form,
    setForm,
    saleItems,
    setSaleItems,
    saleTotal,
    saveSale,
    loading,
    closeSale,
    products,
  } = store;
  return (
    <div
      className={modalBackdrop}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeSale();
      }}
    >
      <div className={`${modal} max-w-[950px]`} role="dialog" aria-modal="true" aria-label="Catat penjualan">
        <div className={modalHeader}>
          <div>
            <p className={eyebrow}>TRANSAKSI BARU</p>
            <h2 className={modalTitle}>Catat penjualan</h2>
          </div>
          <button
            className={iconButton}
            aria-label="Tutup"
            onClick={closeSale}
          >
            <X />
          </button>
        </div>
        <form onSubmit={saveSale}>
          <div className={formGrid}>
            {[
              ["date", "Tanggal", "date"],
              ["customer_name", "Nama pelanggan", "text"],
              ["customer_contact", "Kontak pelanggan", "text"],
            ].map(([k, l, t]) => (
              <label className={fieldLabel} key={k}>
                {l}
                <input
                  className={fieldInput}
                  type={t}
                  value={form[k] || ""}
                  required={k === "date"}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <h3 className="mt-7 mb-3.5 text-base">Item produk</h3>
          <div className="grid gap-3">
            {saleItems.map((it, i) => (
              <div className="grid grid-cols-[2fr_repeat(3,1fr)_35px] items-end gap-2.5 rounded-[10px] bg-surface-muted p-3 mobile:grid-cols-2" key={i}>
                <label className={`${fieldLabel} mobile:col-span-full`}>
                  Produk
                  <select
                    className={fieldInput}
                    required
                    value={it.product_id}
                    onChange={(e) => {
                      const p = products.find(
                        (x) => String(x.id) === e.target.value,
                      );
                      setSaleItems(
                        saleItems.map((x, j) =>
                          j === i
                            ? {
                                ...x,
                                product_id: e.target.value,
                                unit_price: String(p?.price ?? 0),
                                unit_cost: String(p?.production_cost ?? 0),
                              }
                            : x,
                        ),
                      );
                    }}
                  >
                    <option value="">Pilih produk</option>
                    {products
                      .filter((p) => Number(p.active))
                      .map((p) => (
                        <option key={String(p.id)} value={String(p.id)}>
                          {String(p.name)}
                        </option>
                      ))}
                  </select>
                </label>
                {[
                  ["quantity", "Jumlah"],
                  ["unit_price", "Harga/unit"],
                  ["unit_cost", "Biaya/unit"],
                ].map(([k, l]) => (
                  <label className={fieldLabel} key={k}>
                    {l}
                    <input
                      className={fieldInput}
                      type="number"
                      min={k === "quantity" ? 1 : 0}
                      step="1"
                      required
                      value={it[k as keyof typeof it]}
                      onChange={(e) =>
                        setSaleItems(
                          saleItems.map((x, j) =>
                            j === i ? { ...x, [k]: e.target.value } : x,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
                <button
                  type="button"
                  className={`${iconButton} text-danger! mobile:justify-self-end`}
                  aria-label="Hapus item"
                  disabled={saleItems.length === 1}
                  onClick={() =>
                    setSaleItems(saleItems.filter((_, j) => j !== i))
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className={secondaryButton}
            onClick={() =>
              setSaleItems([
                ...saleItems,
                { product_id: "", quantity: "1", unit_price: "0", unit_cost: "0" },
              ])
            }
          >
            <Plus size={16} />
            Tambah item
          </button>
          <div className={`${formGrid} mt-6`}>
            {[
              ["discount", "Diskon", "number"],
              ["additional_cost", "Biaya tambahan", "number"],
            ].map(([k, l, t]) => (
              <label className={fieldLabel} key={k}>
                {l}
                <input
                  className={fieldInput}
                  type={t}
                  min="0"
                  step="1"
                  value={form[k] || "0"}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
            <label className={fieldLabel}>
              Metode pembayaran
              <select
                className={fieldInput}
                value={form.payment_method}
                onChange={(e) =>
                  setForm({ ...form, payment_method: e.target.value })
                }
              >
                <option value="cash">Tunai</option>
                <option value="transfer">Transfer</option>
                <option value="ewallet">E-wallet</option>
                <option value="other">Lainnya</option>
              </select>
            </label>
            <label className={fieldLabel}>
              Status pembayaran
              <select
                className={fieldInput}
                value={form.payment_status}
                onChange={(e) =>
                  setForm({ ...form, payment_status: e.target.value })
                }
              >
                <option value="unpaid">Belum dibayar</option>
                <option value="partial">Sebagian</option>
                <option value="paid">Lunas</option>
              </select>
            </label>
            <label className={fieldLabel}>
              Status pesanan
              <select
                className={fieldInput}
                value={form.order_status}
                onChange={(e) =>
                  setForm({ ...form, order_status: e.target.value })
                }
              >
                <option value="new">Baru</option>
                <option value="processing">Diproses</option>
                <option value="completed">Selesai</option>
              </select>
            </label>
            <label className={fieldLabel}>
              Catatan
              <textarea
                rows={2}
                value={form.notes || ""}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
          </div>
          <div className="mt-[22px] flex items-center justify-between rounded-[10px] bg-highlight p-[18px] text-highlight-ink">
            <span>Total transaksi</span>
            <strong className="text-[1.35rem]">{rupiah(saleTotal)}</strong>
          </div>
          <div className={`${formActions} justify-end`}>
            <button
              type="button"
              className={secondaryButton}
              onClick={closeSale}
            >
              Batal
            </button>
            <button className={primaryButton} disabled={loading}>
              <Save size={17} />
              Simpan penjualan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
