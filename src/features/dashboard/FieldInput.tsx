import type { Field, Row } from "./types";
import { useState } from "react";

export default function FieldInput({
  field,
  value,
  onChange,
  categories = [],
}: {
  field: Field;
  value: unknown;
  onChange: (v: string) => void;
  categories?: Row[];
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  if (field.type === "photo") {
    const upload = async (file?: File) => {
      if (!file) return;
      setUploadError("");
      if (file.size > 5 * 1024 * 1024) { setUploadError("Foto maksimal 5 MB"); return; }
      setUploading(true);
      try {
        const body = new FormData(); body.set("photo", file);
        const response = await fetch("/api/product-image", { method: "POST", body, credentials: "same-origin" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unggah foto gagal");
        onChange(data.url);
      } catch (error) { setUploadError((error as Error).message); }
      finally { setUploading(false); }
    };
    return <div className="photo-field">
      {value ? <img className="photo-preview" src={String(value)} alt="Preview foto produk" /> : <div className="photo-placeholder">Belum ada foto</div>}
      <div className="photo-actions">
        <span className="button secondary">Pilih foto<input aria-label="Pilih foto produk" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void upload(e.target.files?.[0])} /></span>
        <span className="button secondary">Ambil foto<input aria-label="Ambil foto produk" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={(e) => void upload(e.target.files?.[0])} /></span>
      </div>
      {uploading && <span role="status">Mengunggah foto…</span>}
      {uploadError && <span role="alert" className="field-error">{uploadError}</span>}
      <span className="field-help">JPG, PNG, atau WebP, maksimal 5 MB. Kamera tersedia bila perangkat mendukung.</span>
    </div>;
  }
  if (field.type === "checkbox")
    return (
      <>
        <input
          type="checkbox"
          checked={String(value) === "1"}
          onChange={(e) => onChange(e.target.checked ? "1" : "0")}
        />
        <span className="field-help">
          Centang jika biaya ini sudah masuk biaya produksi item. Laporan tidak
          akan menguranginya dua kali.
        </span>
      </>
    );
  const opts = ["category", "expense-category", "sale", "product"].includes(
    field.type || "",
  )
    ? categories.map((c) => ({
        value: String(c.id),
        label: String(c.name ?? c.number),
      }))
    : field.options;
  if (opts)
    return (
      <select
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
        required={field.required}
      >
        <option value="">Pilih {field.label.toLowerCase()}</option>
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  if (["description", "notes"].includes(field.key))
    return (
      <textarea
        rows={3}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  return (
    <input
      type={field.type || "text"}
      min={field.type === "number" ? 0 : undefined}
      step={field.type === "number" ? 1 : undefined}
      value={String(value ?? "")}
      required={field.required}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
