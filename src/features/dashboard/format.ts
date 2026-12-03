export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export const rupiah = (n: unknown) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
export const formatDate = (v: unknown) =>
  v
    ? new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(String(v) + "T12:00:00+07:00"))
    : "—";
export function statusLabel(v: string) {
  return (
    (
      {
        new: "Baru",
        processing: "Diproses",
        completed: "Selesai",
        cancelled: "Dibatalkan",
      } as Record<string, string>
    )[v] || v
  );
}
