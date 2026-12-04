import { secondaryButton, fieldHelp } from "@/features/global/ui-classes";
import { useState } from "react";
import type { FieldInputProps } from "@/features/global/entities/types";

export default function ProductPhotoInput({
  value,
  onChange,
}: Pick<FieldInputProps, "value" | "onChange">) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const upload = async (file?: File) => {
    if (!file) return;
    setUploadError("");
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Foto maksimal 5 MB");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.set("photo", file);
      const response = await fetch("/api/product-image", {
        method: "POST",
        body,
        credentials: "same-origin",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unggah foto gagal");
      onChange(data.url);
    } catch (error) {
      setUploadError((error as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mt-2 grid gap-3">
      {value ? (
        <img className="h-[170px] w-full max-w-[260px] rounded-[14px] border border-photo-border bg-photo object-cover" src={String(value)} alt="Preview foto produk" />
      ) : (
        <div className="grid h-[170px] w-full max-w-[260px] place-items-center rounded-[14px] border border-photo-border bg-photo text-photo-ink">Belum ada foto</div>
      )}
      <div className="flex flex-wrap gap-2">
        <span className={`${secondaryButton} relative cursor-pointer overflow-hidden focus-within:ring-2 focus-within:ring-input-focus`}>
          Pilih foto
          <input
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            aria-label="Pilih foto produk"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void upload(e.target.files?.[0])}
          />
        </span>
        <span className={`${secondaryButton} relative cursor-pointer overflow-hidden focus-within:ring-2 focus-within:ring-input-focus`}>
          Ambil foto
          <input
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            aria-label="Ambil foto produk"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={(e) => void upload(e.target.files?.[0])}
          />
        </span>
      </div>
      {uploading && <span role="status">Mengunggah foto…</span>}
      {uploadError && <span role="alert" className="text-danger-ink">{uploadError}</span>}
      <span className={fieldHelp}>
        JPG, PNG, atau WebP, maksimal 5 MB. Kamera tersedia bila perangkat mendukung.
      </span>
    </div>
  );
}
