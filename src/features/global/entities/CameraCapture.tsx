import { useEffect, useRef, useState } from "react";
import { primaryButton, secondaryButton } from "@/features/global/ui-classes";

export default function CameraCapture({ onCapture, onClose, onNativeCamera }: {
  onCapture: (photo: File) => void;
  onClose: () => void;
  onNativeCamera: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let closed = false;
    let stream: MediaStream | undefined;
    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } },
        });
        if (closed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        video.srcObject = stream;
        await video.play();
      } catch (failure) {
        stream?.getTracks().forEach((track) => track.stop());
        if (closed) return;
        const denied = failure instanceof DOMException && failure.name === "NotAllowedError";
        setError(denied
          ? "Izin kamera belum diberikan. Izinkan kamera di pengaturan situs, lalu coba lagi, atau pilih foto dari perangkat."
          : "Kamera belum bisa dibuka. Coba gunakan kamera perangkat atau pilih foto yang sudah ada.");
      }
    };
    void start();
    return () => {
      closed = true;
      stream?.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    };
  }, []);

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth || capturing) return;
    const scale = Math.min(1, 1920 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Foto belum bisa dibuat. Coba gunakan kamera perangkat.");
      return;
    }

    setCapturing(true);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (videoRef.current !== video) return;
      setCapturing(false);
      if (blob) onCapture(new File([blob], "foto-kamera.jpg", { type: "image/jpeg" }));
      else setError("Foto belum bisa dibuat. Coba gunakan kamera perangkat.");
    }, "image/jpeg", 0.88);
  };

  return (
    <div className="grid gap-3 rounded-xl border border-panel-border bg-control p-3">
      <video
        ref={videoRef}
        className={`aspect-video max-h-72 w-full rounded-lg bg-photo object-contain ${error ? "hidden" : ""}`}
        aria-label="Pratinjau kamera"
        playsInline
        muted
        onLoadedData={() => setReady(true)}
      />
      {error && <p role="alert" className="mb-0 text-danger-ink">{error}</p>}
      {!error && !ready && <p role="status" className="mb-0 text-muted">Menunggu kamera dan izin dari browser…</p>}
      <div className="flex flex-wrap gap-2">
        {!error && (
          <button type="button" className={primaryButton} disabled={!ready || capturing} onClick={capture}>
            Ambil foto
          </button>
        )}
        {error && (
          <button type="button" className={secondaryButton} onClick={onNativeCamera}>
            Gunakan kamera perangkat
          </button>
        )}
        <button type="button" className={secondaryButton} onClick={onClose}>Tutup kamera</button>
      </div>
    </div>
  );
}
