"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  Layers,
  Receipt,
  Sparkles,
} from "lucide-react";
import PageFeedback from "@/features/global/PageFeedback";
import PageHeading from "@/features/global/PageHeading";
import type { Row } from "@/features/global/types";
import { rupiah } from "@/features/global/format";
import { useLoad } from "@/features/global/use-load";
import { api } from "@/lib/client/api";
import FilamentInputs from "./FilamentInputs";
import OnlinePricing from "./OnlinePricing";
import {
  calculateHpp,
  costFields,
  initialCosts,
  type FilamentLine,
} from "./calculate";

const loadMaterials = (): Promise<Row[]> => api("materials");
const blankLine = (id: number): FilamentLine => ({
  id,
  materialId: "",
  grams: "",
  pricePerKg: "",
});

function AnimatedRupiah({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const start = currentRef.current;
    const end = value;
    if (start === end) return;

    let frameId = 0;
    const duration = 260;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(start + (end - start) * eased);
      currentRef.current = next;
      setDisplay(next);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <>{rupiah(display)}</>;
}

export default function HppPage() {
  const materials = useLoad(loadMaterials);
  const [inputs, setInputs] = useState(initialCosts);
  const [lines, setLines] = useState([blankLine(0)]);
  const nextLineId = useRef(1);
  const calculation = calculateHpp(lines, inputs);

  return (
    <>
      <PageHeading
        title="Kalkulator HPP"
        description="Hitung biaya produksi 3D print dan simulasikan harga jual online."
      >
        <a
          href="#harga-jual-online"
          className="inline-flex items-center gap-2 rounded-full border border-input-border/80 bg-surface px-4 py-2.5 text-xs font-bold text-ink shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-control compact:justify-self-start"
        >
          <Sparkles size={14} className="text-highlight-ink" />
          <span>Simulasi jual online</span>
        </a>
      </PageHeading>

      <PageFeedback
        error={
          materials.error
            ? `Harga filament tidak dapat dimuat. \${materials.error}`
            : ""
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        {/* Kolom Kiri: Input Bahan & Biaya */}
        <div className="grid min-w-0 gap-5">
          {/* Kartu Bahan Filament */}
          <section className="rounded-3xl bg-surface p-5 shadow-2xs transition-all duration-300 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-primary text-ink">
                <Layers size={18} />
              </span>
              <div>
                <h2 className="mb-0.5 text-base font-extrabold text-ink">
                  Bahan filament
                </h2>
                <p className="mb-0 text-xs text-muted">
                  Gunakan total berat satu batch termasuk support & purge. Pilih
                  stok untuk isi otomatis.
                </p>
              </div>
            </div>

            <FilamentInputs
              lines={lines}
              materials={materials.data ?? []}
              update={(id, patch) =>
                setLines((previous) =>
                  previous.map((line) =>
                    line.id === id ? { ...line, ...patch } : line,
                  ),
                )
              }
              add={() => {
                const line = blankLine(nextLineId.current++);
                setLines((previous) => [...previous, line]);
              }}
              remove={(id) =>
                setLines((previous) => previous.filter((line) => line.id !== id))
              }
            />
          </section>

          {/* Kartu Biaya Produksi */}
          <section className="rounded-3xl bg-surface p-5 shadow-2xs transition-all duration-300 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-control text-ink">
                <Receipt size={18} />
              </span>
              <div>
                <h2 className="mb-0.5 text-base font-extrabold text-ink">
                  Biaya produksi
                </h2>
                <p className="mb-0 text-xs text-muted">
                  Masukkan durasi cetak, listrik, penyusutan mesin, dan jumlah
                  unit per batch.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {costFields.map(({ key, label, step }) => (
                <label
                  key={key}
                  className="flex flex-col gap-1.5 text-xs font-bold text-ink"
                >
                  <span>{label}</span>
                  <input
                    className="w-full rounded-2xl border border-transparent bg-control px-4 py-2.5 text-xs font-semibold tabular-nums text-ink placeholder:text-muted transition-all duration-150 focus:border-input-focus focus:bg-surface focus:ring-2 focus:ring-input-ring"
                    type="number"
                    step={step}
                    min={key === "quantity" ? 1 : 0}
                    placeholder={key === "quantity" ? undefined : "0"}
                    value={inputs[key]}
                    onChange={(event) =>
                      setInputs({ ...inputs, [key]: event.target.value })
                    }
                  />
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* Kolom Kanan: Kartu Sticky Hasil Simulasi */}
        <section className="min-w-0 rounded-3xl bg-surface p-5 shadow-2xs transition-all duration-300 sm:p-6 xl:sticky xl:top-5">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-sidebar text-primary">
              <Calculator size={18} />
            </span>
            <div>
              <h2 className="mb-0 text-base font-extrabold text-ink">
                Hasil simulasi
              </h2>
              <p className="mb-0 text-[11px] text-muted">
                Kalkulasi real-time per batch
              </p>
            </div>
          </div>

          {"error" in calculation ? (
            <div className="rounded-2xl border border-danger-ink/25 bg-error p-4 text-xs font-semibold text-danger-ink">
              {calculation.error}
            </div>
          ) : (
            <>
              {/* Hero Highlight HPP Per Unit */}
              <div className="relative mb-4 overflow-hidden rounded-2xl bg-sidebar p-5 text-on-dark shadow-sm">
                <div className="pointer-events-none absolute -top-8 -right-8 size-28 rounded-full bg-primary/15 blur-xl" />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                  HPP per unit
                </span>
                <output
                  aria-live="polite"
                  className="mt-2.5 block text-3xl font-extrabold tracking-tight tabular-nums text-primary wrap-anywhere"
                >
                  <AnimatedRupiah value={calculation.unitCost} />
                </output>
              </div>

              {/* Rincian Biaya */}
              <dl className="divide-y divide-gray-100 text-xs">
                {calculation.breakdown.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-control/60"
                  >
                    <dt className="font-medium text-muted">{label}</dt>
                    <dd className="text-right font-bold tabular-nums text-ink">
                      {rupiah(value)}
                    </dd>
                  </div>
                ))}
                <div className="mt-1 flex items-center justify-between gap-3 rounded-xl bg-control px-3 py-3 font-extrabold text-ink">
                  <dt>Total biaya batch</dt>
                  <dd className="text-right tabular-nums">
                    {rupiah(calculation.total)}
                  </dd>
                </div>
              </dl>
            </>
          )}

          <p className="mt-4 text-[11px] leading-relaxed text-muted">
            HPP per unit dibulatkan ke atas ke rupiah penuh. Masukkan nilainya
            di Data Produk untuk digunakan pada penjualan.
          </p>

          <Link
            href="/products"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-extrabold text-ink transition-all duration-200 hover:-translate-y-0.5 hover:brightness-95"
          >
            <span>Buka Data Produk</span>
            <ArrowUpRight size={15} />
          </Link>
        </section>
      </div>

      <OnlinePricing
        unitCost={"error" in calculation ? null : calculation.unitCost}
      />
    </>
  );
}