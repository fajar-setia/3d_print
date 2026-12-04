"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Search, ReceiptText, ChevronDown, Check } from "lucide-react";
import { formatDate, rupiah } from "@/features/global/format";
import type { SalesStore } from "./use-sales";

interface StatusOption {
  value: string;
  label: string;
  pillClass: string;
  dotClass: string;
}

const PAYMENT_OPTIONS: StatusOption[] = [
  {
    value: "unpaid",
    label: "Belum dibayar",
    pillClass: "bg-error text-danger-ink border-danger-ink/25 hover:bg-error/70",
    dotClass: "bg-danger-ink",
  },
  {
    value: "partial",
    label: "Sebagian",
    pillClass: "bg-warning text-warning-ink border-warning-ink/25 hover:bg-warning/70",
    dotClass: "bg-warning-ink",
  },
  {
    value: "paid",
    label: "Lunas",
    pillClass: "bg-success text-success-ink border-success-ink/25 hover:bg-success/70",
    dotClass: "bg-success-ink",
  },
];

const ORDER_OPTIONS: StatusOption[] = [
  {
    value: "new",
    label: "Baru",
    pillClass: "bg-pending text-pending-ink border-pending-ink/25 hover:bg-pending/70",
    dotClass: "bg-pending-ink",
  },
  {
    value: "processing",
    label: "Diproses",
    pillClass: "bg-info text-info-ink border-info-ink/25 hover:bg-info/70",
    dotClass: "bg-info-ink",
  },
  {
    value: "completed",
    label: "Selesai",
    pillClass: "bg-highlight text-highlight-ink border-primary-pressed/30 hover:bg-primary-hover",
    dotClass: "bg-highlight-ink",
  },
  {
    value: "cancelled",
    label: "Dibatalkan",
    pillClass: "bg-error text-danger-ink border-danger-ink/25 hover:bg-error/70",
    dotClass: "bg-danger-ink",
  },
];

function StatusDropdown({
  value,
  options,
  ariaLabel,
  onChange,
}: {
  value: string;
  options: StatusOption[];
  ariaLabel: string;
  onChange: (nextValue: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
    openUpward: boolean;
  }>({ top: 0, left: 0, width: 176, openUpward: false });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const current =
    options.find((opt) => opt.value === value) ?? {
      value,
      label: value,
      pillClass: "bg-secondary text-muted border-input-border",
      dotClass: "bg-muted",
    };

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const estimatedMenuHeight = options.length * 38 + 16;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward =
      spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight;

    const menuWidth = Math.max(rect.width, 168);
    const maxLeft = window.innerWidth - menuWidth - 12;
    const left = Math.max(12, Math.min(rect.left, maxLeft));

    setMenuPos({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left,
      width: menuWidth,
      openUpward,
    });
  }, [options.length]);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        buttonRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const handleScrollOrResize = () => updatePosition();

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, updatePosition]);

  return (
    <div className="inline-block">
      <button
        ref={buttonRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-w-[144px] cursor-pointer items-center justify-between gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-150 focus:ring-2 focus:ring-input-ring ${current.pillClass}`}
      >
        <span className="flex items-center gap-2">
          <span className={`size-2 shrink-0 rounded-full ${current.dotClass}`} />
          <span>{current.label}</span>
        </span>
        <ChevronDown
          size={14}
          className={`shrink-0 opacity-75 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              top: menuPos.top,
              left: menuPos.left,
              width: menuPos.width,
              transform: menuPos.openUpward ? "translateY(-100%)" : undefined,
            }}
            className="z-50 rounded-2xl border border-panel-border bg-surface p-1.5 shadow-menu"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setOpen(false);
                    if (!isSelected) onChange(opt.value);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? "bg-control font-bold text-ink"
                      : "font-medium text-muted hover:bg-control/80 hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`size-2 shrink-0 rounded-full ${opt.dotClass}`} />
                    <span>{opt.label}</span>
                  </span>
                  {isSelected && (
                    <Check size={14} className="shrink-0 text-ink" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}

export default function SalesSection({ store }: { store: SalesStore }) {
  const { filtered, loading, query, setQuery, updateSale } = store;

  return (
    <section className="rounded-3xl bg-surface p-5 shadow-2xs sm:p-6">
      {/* Toolbar Pencarian & Penghitung Transaksi */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          />
          <input
            className="w-full rounded-full border border-transparent bg-control py-2.5 pr-4 pl-10 text-xs font-medium text-ink placeholder:text-muted transition focus:border-input-focus focus:bg-surface"
            aria-label="Cari penjualan"
            placeholder="Cari nomor invoice atau pelanggan…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-ink">
            {filtered.length} transaksi
          </span>
        </div>
      </div>

      {/* Tabel Data Modern */}
      {filtered.length ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-panel-border text-[11px] font-bold tracking-wider text-muted uppercase">
                <th className="py-3 pr-4 pl-2">Nomor</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3 text-center">Pembayaran</th>
                <th className="py-3 pr-2 pl-4 text-center">Pesanan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filtered.map((r) => {
                const payStatus = String(r.payment_status);
                const ordStatus = String(r.order_status);

                return (
                  <tr
                    key={String(r.id)}
                    className="group transition-colors hover:bg-control/70"
                  >
                    {/* Nomor Invoice */}
                    <td className="py-3.5 pr-4 pl-2 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-control text-ink transition group-hover:bg-primary">
                          <ReceiptText size={15} />
                        </span>
                        <strong className="text-xs font-bold text-ink">
                          {String(r.number)}
                        </strong>
                      </div>
                    </td>

                    {/* Tanggal */}
                    <td className="px-4 py-3.5 text-xs font-medium whitespace-nowrap text-muted">
                      {formatDate(r.date)}
                    </td>

                    {/* Pelanggan */}
                    <td className="px-4 py-3.5 text-xs font-semibold text-ink">
                      {String(r.customer_name || "Pelanggan Umum")}
                    </td>

                    {/* Total */}
                    <td className="px-4 py-3.5 text-xs font-extrabold whitespace-nowrap tabular-nums text-ink">
                      {rupiah(r.total)}
                    </td>

                    {/* Status Pembayaran */}
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <StatusDropdown
                        ariaLabel={"Status pembayaran " + r.number}
                        value={payStatus}
                        options={PAYMENT_OPTIONS}
                        onChange={(val) => updateSale(r, "payment_status", val)}
                      />
                    </td>

                    {/* Status Pesanan */}
                    <td className="py-3.5 pr-2 pl-4 text-center whitespace-nowrap">
                      <StatusDropdown
                        ariaLabel={"Status pesanan " + r.number}
                        value={ordStatus}
                        options={ORDER_OPTIONS}
                        onChange={(val) => updateSale(r, "order_status", val)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl bg-control px-5 py-14 text-center">
          <p className="mb-1 text-sm font-bold text-ink">
            {loading ? "Memuat data penjualan…" : "Belum ada transaksi penjualan"}
          </p>
          {!loading && (
            <p className="mb-0 text-xs text-muted">
              Transaksi baru yang dibuat akan otomatis muncul di daftar ini.
            </p>
          )}
        </div>
      )}
    </section>
  );
}