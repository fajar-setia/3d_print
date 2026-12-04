import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import PageFeedback from "@/features/global/PageFeedback";
import type { Row } from "@/features/global/types";
import {
  fieldInput, fieldLabel, formActions, formGrid, iconButton, modal,
  modalHeader, modalTitle, primaryButton, secondaryButton,
} from "@/features/global/ui-classes";
import { useLoad } from "@/features/global/use-load";
import { api } from "@/lib/client/api";
import { formatGrams } from "./format-grams";

type Stock = {
  stock_grams: number;
  movements: {
    id: number;
    delta_grams: number;
    balance_grams: number;
    notes: string;
    created_at: string;
  }[];
};

const timestamp = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  dateStyle: "medium",
  timeStyle: "short",
});

export default function StockDialog({ material, close, onChange }: {
  material: Row;
  close: () => void;
  onChange: () => Promise<void>;
}) {
  const endpoint = `material-stock/${material.id}`;
  const fetchStock = useCallback((): Promise<Stock> => api(endpoint), [endpoint]);
  const { data, loading, error, reload } = useLoad(fetchStock);
  const [direction, setDirection] = useState("in");
  const [grams, setGrams] = useState("");
  const [notes, setNotes] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  const recordMovement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setSaving(true);
    setSaveError("");
    try {
      await api(endpoint, "POST", { direction, grams: Number(grams), notes });
      setGrams("");
      setNotes("");
      await Promise.all([reload(), onChange()]);
    } catch (failure) {
      setSaveError((failure as Error).message);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      className={`${modal} m-auto max-w-[620px] text-ink backdrop:bg-dialog-overlay motion-safe:backdrop:animate-scrim-in`}
      aria-labelledby="stock-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) close();
      }}
    >
      <div className={modalHeader}>
        <div>
          <h2 id="stock-dialog-title" className={modalTitle}>Stok {String(material.name)}</h2>
          <p className="mt-2 mb-0 text-sm text-muted" aria-live="polite">
            Saldo tersedia <strong className="text-ink">{formatGrams(data?.stock_grams ?? Number(material.stock_grams ?? 0))}</strong>
          </p>
        </div>
        <button className={iconButton} type="button" aria-label="Tutup" onClick={close} disabled={saving}>
          <X size={20} />
        </button>
      </div>
      <PageFeedback error={saveError || error} />
      <form onSubmit={recordMovement}>
        <div className={formGrid}>
          <label className={fieldLabel}>
            Jenis pergerakan
            <select className={fieldInput} value={direction} onChange={(event) => setDirection(event.target.value)}>
              <option value="in">Stok masuk</option>
              <option value="out">Stok keluar</option>
            </select>
          </label>
          <label className={fieldLabel}>
            Jumlah (gram)
            <input className={fieldInput} type="number" min="1" step="1" required
              value={grams} onChange={(event) => setGrams(event.target.value)} />
          </label>
          <label className={`${fieldLabel} col-span-full`}>
            Catatan
            <input className={fieldInput} maxLength={500} value={notes}
              onChange={(event) => setNotes(event.target.value)} />
          </label>
        </div>
        <div className={`${formActions} justify-end`}>
          <button type="button" className={secondaryButton} onClick={close} disabled={saving}>Tutup</button>
          <button className={primaryButton} disabled={saving}>{saving ? "Menyimpan…" : "Catat stok"}</button>
        </div>
      </form>
      <section className="mt-6 border-t border-form-divider pt-5" aria-label="Riwayat stok terbaru">
        <h3 className="mb-3 text-sm font-bold">Riwayat stok terbaru</h3>
        {data?.movements.length ? (
          <ul className="divide-y divide-divider">
            {data.movements.map((movement) => (
              <li key={movement.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                <div className="min-w-0">
                  <strong>{movement.delta_grams > 0 ? "Stok masuk" : "Stok keluar"}</strong>
                  <div className="mt-1 wrap-anywhere text-xs text-muted">
                    {timestamp.format(new Date(movement.created_at.replace(" ", "T") + "Z"))}
                    {movement.notes && ` · ${movement.notes}`}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <strong className={movement.delta_grams > 0 ? "text-success-ink" : "text-danger"}>
                    {movement.delta_grams > 0 ? "+" : "−"}{formatGrams(Math.abs(movement.delta_grams))}
                  </strong>
                  <div className="mt-1 text-xs text-muted">Saldo {formatGrams(movement.balance_grams)}</div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-0 text-sm text-muted">
            {loading ? "Memuat riwayat…" : data ? "Belum ada pergerakan stok." : "Riwayat tidak tersedia."}
          </p>
        )}
      </section>
    </dialog>
  );
}
