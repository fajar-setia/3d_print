import { Save, X } from "lucide-react";
import FieldInput from "../FieldInput";
import { configs } from "../configs";
import type { DashboardStore } from "../use-dashboard";

export default function EntityModal({ store }: { store: DashboardStore }) {
  const {
    section,
    editing,
    form,
    setForm,
    loading,
    saveEntity,
    setEditing,
    categories,
    expenseCategories,
    expenseSales,
    products,
  } = store;
  const cfg = configs[section];
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setEditing(null);
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={(editing?.id ? "Ubah " : "Tambah ") + cfg?.title}
      >
        <div className="modal-head">
          <div>
            <p className="eyebrow">DATA MASTER</p>
            <h2>
              {editing?.id ? "Ubah" : "Tambah"} {cfg?.title}
            </h2>
          </div>
          <button
            className="icon-button"
            aria-label="Tutup"
            onClick={() => setEditing(null)}
          >
            <X />
          </button>
        </div>
        <form onSubmit={saveEntity}>
          <div className="form-grid">
            {cfg?.fields.map((f) => (
              <label key={f.key}>
                {f.label}
                <FieldInput
                  field={f}
                  value={form[f.key]}
                  onChange={(v) => setForm({ ...form, [f.key]: v })}
                  categories={
                    f.type === "expense-category"
                      ? expenseCategories
                      : f.type === "sale"
                        ? expenseSales
                        : f.type === "product"
                          ? products
                          : categories
                  }
                />
              </label>
            ))}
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
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
