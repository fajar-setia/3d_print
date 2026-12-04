import {
  primaryButton,
  secondaryButton,
  iconButton,
  eyebrow,
  fieldLabel,
  formGrid,
  formActions,
  modalBackdrop,
  modal,
  modalHeader,
  modalTitle,
} from "@/features/global/ui-classes";
import { Save, X } from "lucide-react";
import FieldInput from "./FieldInput";
import type { EntityStore } from "./use-entities";

export default function EntityModal({ store }: { store: EntityStore }) {
  const {
    config,
    editing,
    form,
    setForm,
    loading,
    saveEntity,
    setEditing,
    references,
  } = store;
  return (
    <div
      className={modalBackdrop}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setEditing(null);
      }}
    >
      <div
        className={`${modal} max-w-[600px]`}
        role="dialog"
        aria-modal="true"
        aria-label={(editing?.id ? "Ubah " : "Tambah ") + (config.itemLabel ?? config.title)}
      >
        <div className={modalHeader}>
          <div>
            <p className={eyebrow}>DATA MASTER</p>
            <h2 className={modalTitle}>
              {editing?.id ? "Ubah" : "Tambah"} {config.itemLabel ?? config.title}
            </h2>
          </div>
          <button
            className={iconButton}
            aria-label="Tutup"
            onClick={() => setEditing(null)}
          >
            <X />
          </button>
        </div>
        <form onSubmit={saveEntity}>
          <div className={formGrid}>
            {config.fields.map((f) => {
              const Input = f.component ?? FieldInput;
              return (
                <label
                  key={f.key}
                  className={`${fieldLabel} ${f.type === "checkbox" ? "col-span-full grid-cols-[1fr_22px] items-center gap-x-2.5" : "has-[textarea]:col-span-full"}`}
                >
                  {f.label}
                  <Input
                    field={f}
                    value={form[f.key]}
                    onChange={(v) => setForm({ ...form, [f.key]: v })}
                    references={references[f.key]}
                  />
                </label>
              );
            })}
          </div>
          <div className={`${formActions} justify-end`}>
            <button
              type="button"
              className={secondaryButton}
              onClick={() => setEditing(null)}
            >
              Batal
            </button>
            <button className={primaryButton} disabled={loading}>
              <Save size={17} />
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
