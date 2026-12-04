import { secondaryButton, fieldHelp } from "@/features/global/ui-classes";
import { api } from "@/lib/client/api";
import { useRef, useState } from "react";
import type { FieldInputProps } from "@/features/global/entities/types";
import CameraCapture from "./CameraCapture";

export default function PhotoInput({
  field,
  onBusyChange,
  value,
  onChange,
}: FieldInputProps) {
  const filePicker = useRef<HTMLInputElement>(null);
  const nativeCamera = useRef<HTMLInputElement>(null);
  const cameraButton = useRef<HTMLButtonElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const upload = async (file?: File) => {
    if (!file || uploading) return;
    setUploadError("");
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Foto maksimal 5 MB");
      return;
    }
    setUploading(true);
    onBusyChange?.(true);
    try {
      const body = new FormData();
      body.set("photo", file);
      const data = await api("product-image", "POST", body);
      onChange(data.url);
    } catch (error) {
      setUploadError((error as Error).message);
    } finally {
      setUploading(false);
      onBusyChange?.(false);
    }
  };

  return (
    <div className="mt-2 grid gap-3">
      {value ? (
        <img className="h-[170px] w-full max-w-[260px] rounded-[14px] border border-photo-border bg-photo object-cover" src={String(value)} alt={field.label} />
      ) : (
        <div className="grid h-[170px] w-full max-w-[260px] place-items-center rounded-[14px] border border-photo-border bg-photo text-photo-ink">Belum ada foto</div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={secondaryButton} disabled={uploading} onClick={() => {
          setCameraOpen(false);
          filePicker.current?.click();
        }}>
          Pilih foto
        </button>
        <button ref={cameraButton} type="button" className={secondaryButton} disabled={uploading || cameraOpen} onClick={() => {
          setUploadError("");
          if (typeof navigator.mediaDevices?.getUserMedia === "function") setCameraOpen(true);
          else nativeCamera.current?.click();
        }}>
          Buka kamera
        </button>
        <input
          ref={filePicker}
          hidden
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <input
          ref={nativeCamera}
          hidden
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {Boolean(value) && (
          <button type="button" className={secondaryButton} disabled={uploading} onClick={() => onChange("")}>
            Lepas foto
          </button>
        )}
      </div>
      {cameraOpen && (
        <CameraCapture
          onClose={() => {
            setCameraOpen(false);
            requestAnimationFrame(() => cameraButton.current?.focus());
          }}
          onCapture={(photo) => {
            setCameraOpen(false);
            void upload(photo);
          }}
          onNativeCamera={() => {
            setCameraOpen(false);
            nativeCamera.current?.click();
          }}
        />
      )}
      {uploading && <span role="status">Mengunggah foto…</span>}
      {uploadError && <span role="alert" className="text-danger-ink">{uploadError}</span>}
      <span className={fieldHelp}>
        JPG, PNG, atau WebP, maksimal 5 MB. Kamera tersedia bila perangkat mendukung.
      </span>
    </div>
  );
}
