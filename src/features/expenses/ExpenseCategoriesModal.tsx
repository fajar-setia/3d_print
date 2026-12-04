import {
  primaryButton,
  iconButton,
  fieldLabel,
  fieldInput,
  modalBackdrop,
  modal,
  modalHeader,
  modalTitle,
  errorAlert,
} from "@/features/global/ui-classes";
import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { api } from "@/lib/client/api";
import type { Row } from "@/features/global/types";

export default function ExpenseCategoriesModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const [rows, setRows] = useState<Row[]>([]),
    [name, setName] = useState(""),
    [error, setError] = useState("");
  useEffect(() => {
    api("expense-categories")
      .then(setRows)
      .catch((e) => setError(e.message));
  }, []);
  return (
    <div className={modalBackdrop}>
      <div
        className={`${modal} max-w-[600px]`}
        role="dialog"
        aria-modal="true"
        aria-label="Kategori biaya"
      >
        <div className={modalHeader}>
          <h2 className={modalTitle}>Kategori biaya</h2>
          <button className={iconButton} onClick={onClose} aria-label="Tutup">
            <X />
          </button>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api("expense-categories", "POST", { name, active: true });
              setRows(await api("expense-categories"));
              setName("");
            } catch (e) {
              setError((e as Error).message);
            }
          }}
        >
          <label className={fieldLabel}>
            Nama kategori
            <input
              className={fieldInput}
              value={name}
              required
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button className={primaryButton}>
            <Plus size={16} />
            Tambah
          </button>
        </form>
        {error && (
          <p role="alert" className={errorAlert}>
            {error}
          </p>
        )}
        <div>
          {rows.map((r) => (
            <div className="flex items-center gap-3 border-b border-divider py-[13px] text-[0.87rem] last:border-0" key={String(r.id)}>
              <span>{String(r.name)}</span>
              <button
                className={`${iconButton} text-danger!`}
                aria-label={"Arsipkan " + r.name}
                onClick={async () => {
                  if (!confirm("Arsipkan kategori biaya ini?")) return;
                  try {
                    await api("expense-categories/" + r.id, "DELETE");
                    setRows(await api("expense-categories"));
                  } catch (e) {
                    setError((e as Error).message);
                  }
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
