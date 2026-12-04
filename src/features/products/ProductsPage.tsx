"use client";

import Link from "next/link";
import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check, Tags } from "lucide-react";
import EntityPage from "@/features/global/entities/EntityPage";
import { useEntities } from "@/features/global/entities/use-entities";
import { api } from "@/lib/client/api";
import { productsConfig } from "./config";

interface FilterOption {
  value: string;
  label: string;
  dotClass?: string;
}

function FilterDropdown({
  value,
  options,
  ariaLabel,
  onChange,
}: {
  value: string;
  options: FilterOption[];
  ariaLabel: string;
  onChange: (nextValue: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
  }>({ top: 0, left: 0, width: 176 });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const current =
    options.find((opt) => opt.value === value) ?? options[0] ?? {
      value,
      label: value,
    };

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const menuWidth = Math.max(rect.width, 180);
    const maxLeft = window.innerWidth - menuWidth - 12;
    const left = Math.max(12, Math.min(rect.left, maxLeft));

    setMenuPos({
      top: rect.bottom + 6,
      left,
      width: menuWidth,
    });
  }, []);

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

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  const isFiltered = value !== "" && value !== "all";

  return (
    <div className="inline-block">
      <button
        ref={buttonRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-w-[148px] cursor-pointer items-center justify-between gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-all duration-150 ${
          isFiltered
            ? "border-input-focus bg-sidebar text-on-dark"
            : "border-input-border/80 bg-control text-ink hover:bg-icon-hover/70"
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          {current.dotClass && (
            <span className={`size-2 shrink-0 rounded-full ${current.dotClass}`} />
          )}
          <span className="truncate">{current.label}</span>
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
            }}
            className="z-50 max-h-64 overflow-y-auto rounded-2xl border border-panel-border bg-surface p-1.5 shadow-menu"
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
                  <span className="flex items-center gap-2 truncate">
                    {opt.dotClass && (
                      <span
                        className={`size-2 shrink-0 rounded-full ${opt.dotClass}`}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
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

async function loadReferences() {
  return { category_id: await api("categories") };
}

export default function ProductsPage() {
  const store = useEntities(productsConfig, loadReferences);
  const [productCategoryFilter, setProductCategoryFilter] = useState("");
  const [productStatusFilter, setProductStatusFilter] = useState("all");

  const categories = store.references.category_id ?? [];

  const categoryOptions: FilterOption[] = [
    { value: "", label: "Semua kategori" },
    ...categories.map((c) => ({
      value: String(c.id),
      label: String(c.name),
    })),
  ];

  const statusOptions: FilterOption[] = [
    { value: "all", label: "Semua status" },
    { value: "1", label: "Aktif", dotClass: "bg-success-ink" },
    { value: "0", label: "Nonaktif", dotClass: "bg-danger-ink" },
  ];

  const rows = store.filtered.filter(
    (row) =>
      (!productCategoryFilter ||
        String(row.category_id) === productCategoryFilter) &&
      (productStatusFilter === "all" ||
        String(Number(row.active)) === productStatusFilter),
  );

  return (
    <EntityPage
      store={store}
      rows={rows}
      toolbar={
        <>
          <FilterDropdown
            ariaLabel="Filter kategori produk"
            value={productCategoryFilter}
            options={categoryOptions}
            onChange={setProductCategoryFilter}
          />
          <FilterDropdown
            ariaLabel="Filter status produk"
            value={productStatusFilter}
            options={statusOptions}
            onChange={setProductStatusFilter}
          />
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 rounded-full border border-input-border/80 bg-surface px-4 py-2 text-xs font-bold text-ink transition hover:bg-control"
          >
            <Tags size={14} />
            <span>Kelola kategori</span>
          </Link>
        </>
      }
    />
  );
}