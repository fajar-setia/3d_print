"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Plus, Trash2 } from "lucide-react";
import type { Row } from "@/features/global/types";
import { rupiah } from "@/features/global/format";
import type { FilamentLine } from "./calculate";

function MaterialSelect({
  value,
  materials,
  onChange,
}: {
  value: string;
  materials: Row[];
  onChange: (materialId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 240 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = materials.find((row) => String(row.id) === value);
  const selectedLabel = selected
    ? [selected.name, selected.brand, selected.color].filter(Boolean).join(" · ")
    : "Isi harga manual";

  const updatePos = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = Math.max(rect.width, 240);
    const maxLeft = window.innerWidth - width - 12;
    setMenuPos({
      top: rect.bottom + 6,
      left: Math.max(12, Math.min(rect.left, maxLeft)),
      width,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePos();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (btnRef.current?.contains(target) || menuRef.current?.contains(target))
        return;
      setOpen(false);
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open, updatePos]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-input-border/80 bg-surface px-3.5 py-2.5 text-left text-xs font-semibold text-ink transition-all duration-150 hover:border-input-focus/40 focus:border-input-focus"
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-muted transition-transform duration-200 ${
            open ? "rotate-180 text-ink" : ""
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
            }}
            className="z-50 max-h-64 overflow-y-auto rounded-2xl border border-panel-border bg-surface p-1.5 shadow-menu"
          >
            <button
              type="button"
              role="option"
              aria-selected={value === ""}
              onClick={() => {
                setOpen(false);
                onChange("");
              }}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                value === ""
                  ? "bg-control font-bold text-ink"
                  : "font-medium text-muted hover:bg-control"
              }`}
            >
              <span>Isi harga manual</span>
              {value === "" && <Check size={14} className="text-ink" />}
            </button>

            {materials.map((row) => {
              const id = String(row.id);
              const isSelected = id === value;
              const title = [row.name, row.brand, row.color]
                .filter(Boolean)
                .join(" · ");
              return (
                <button
                  key={id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setOpen(false);
                    onChange(id);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? "bg-control font-bold text-ink"
                      : "font-medium text-muted hover:bg-control"
                  }`}
                >
                  <span className="truncate">{title}</span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded-full bg-control px-2 py-0.5 text-[10px] font-bold text-muted">
                      {rupiah(row.price_per_kg)}/kg
                    </span>
                    {isSelected && (
                      <Check size={14} className="text-ink" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}

export default function FilamentInputs({
  lines,
  materials,
  update,
  add,
  remove,
}: {
  lines: FilamentLine[];
  materials: Row[];
  update: (id: number, patch: Partial<FilamentLine>) => void;
  add: () => void;
  remove: (id: number) => void;
}) {
  return (
    <div className="grid gap-3">
      {lines.map((line, index) => (
        <div
          key={line.id}
          className="@container min-w-0 rounded-2xl border border-panel-border bg-control p-4 transition-all duration-200 hover:border-input-border"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-extrabold text-ink">
              <span className="grid size-5 place-items-center rounded-full bg-sidebar text-[10px] font-bold text-primary">
                {index + 1}
              </span>
              <span>Filament {index + 1}</span>
            </span>

            {lines.length > 1 && (
              <button
                type="button"
                className="grid size-7 cursor-pointer place-items-center rounded-xl text-danger-ink transition hover:bg-error/70 hover:text-danger-ink"
                aria-label={`Hapus filament ${index + 1}`}
                title="Hapus filament"
                onClick={() => remove(line.id)}
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 items-end gap-3 @lg:grid-cols-[minmax(0,1.5fr)_1fr_1fr]">
            <div className="col-span-full flex flex-col gap-1.5 @lg:col-span-1">
              <span className="text-[11px] font-bold text-muted">Bahan</span>
              <MaterialSelect
                value={line.materialId}
                materials={materials}
                onChange={(materialId) => {
                  const material = materials.find(
                    (row) => String(row.id) === materialId,
                  );
                  update(line.id, {
                    materialId,
                    pricePerKg: material ? String(material.price_per_kg) : "",
                  });
                }}
              />
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-muted">
                Berat (gram)
              </span>
              <input
                className="w-full rounded-2xl border border-input-border/80 bg-surface px-3.5 py-2.5 text-xs font-semibold tabular-nums text-ink placeholder:text-muted transition focus:border-input-focus"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={line.grams}
                onChange={(event) =>
                  update(line.id, { grams: event.target.value })
                }
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-muted">
                Harga (Rp/kg)
              </span>
              <input
                className="w-full rounded-2xl border border-input-border/80 bg-surface px-3.5 py-2.5 text-xs font-semibold tabular-nums text-ink placeholder:text-muted transition focus:border-input-focus"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                value={line.pricePerKg}
                onChange={(event) =>
                  update(line.id, { pricePerKg: event.target.value })
                }
              />
            </label>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="inline-flex cursor-pointer items-center gap-2 justify-self-start rounded-full border border-input-border/80 bg-surface px-4 py-2 text-xs font-bold text-ink transition-all duration-150 hover:-translate-y-0.5 hover:bg-control"
      >
        <Plus size={15} />
        <span>Tambah bahan</span>
      </button>
    </div>
  );
}