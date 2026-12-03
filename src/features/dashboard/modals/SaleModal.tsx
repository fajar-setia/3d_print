import { Plus, Save, Trash2, X } from "lucide-react";
import { rupiah } from "../format";
import type { DashboardStore } from "../use-dashboard";

export default function SaleModal({ store }: { store: DashboardStore }) {
  const {
    form,
    setForm,
    saleItems,
    setSaleItems,
    saleTotal,
    saveSale,
    loading,
    setEditing,
    products,
  } = store;
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setEditing(null);
      }}
    >
      <div className="modal wide" role="dialog" aria-modal="true" aria-label="Catat penjualan">
        <div className="modal-head">
          <div>
            <p className="eyebrow">TRANSAKSI BARU</p>
            <h2>Catat penjualan</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Tutup"
            onClick={() => setEditing(null)}
          >
            <X />
          </button>
        </div>
        <form onSubmit={saveSale}>
          <div className="form-grid">
            {[
              ["date", "Tanggal", "date"],
              ["customer_name", "Nama pelanggan", "text"],
              ["customer_contact", "Kontak pelanggan", "text"],
            ].map(([k, l, t]) => (
              <label key={k}>
                {l}
                <input
                  type={t}
                  value={form[k] || ""}
                  required={k === "date"}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <h3>Item produk</h3>
          <div className="sale-items">
            {saleItems.map((it, i) => (
              <div className="sale-item" key={i}>
                <label>
                  Produk
                  <select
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
                  <label key={k}>
                    {l}
                    <input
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
                  className="icon-button danger"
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
            className="button secondary"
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
          <div className="form-grid sale-extras">
            {[
              ["discount", "Diskon", "number"],
              ["additional_cost", "Biaya tambahan", "number"],
            ].map(([k, l, t]) => (
              <label key={k}>
                {l}
                <input
                  type={t}
                  min="0"
                  step="1"
                  value={form[k] || "0"}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            ))}
            <label>
              Metode pembayaran
              <select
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
            <label>
              Status pembayaran
              <select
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
            <label>
              Status pesanan
              <select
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
            <label>
              Catatan
              <textarea
                rows={2}
                value={form.notes || ""}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
          </div>
          <div className="sale-total">
            <span>Total transaksi</span>
            <strong>{rupiah(saleTotal)}</strong>
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => setEditing(null)}
            >
              Batal
            </button>
            <button className="button primary" disabled={loading}>
              <Save size={17} />
              Simpan penjualan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
