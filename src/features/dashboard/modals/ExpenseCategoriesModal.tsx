import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { api } from "@/lib/client/api";
import type { Row } from "../types";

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
    <div className="modal-backdrop">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Kategori biaya"
      >
        <div className="modal-head">
          <h2>Kategori biaya</h2>
          <button className="icon-button" onClick={onClose} aria-label="Tutup">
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
          <label>
            Nama kategori
            <input
              value={name}
              required
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button className="button primary">
            <Plus size={16} />
            Tambah
          </button>
        </form>
        {error && (
          <p role="alert" className="alert error">
            {error}
          </p>
        )}
        <div className="rank-list">
          {rows.map((r) => (
            <div key={String(r.id)}>
              <span>{String(r.name)}</span>
              <button
                className="icon-button danger"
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
