"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import PageFeedback from "@/features/global/PageFeedback";
import PageHeading from "@/features/global/PageHeading";
import type { Row } from "@/features/global/types";
import { rupiah } from "@/features/global/format";
import {
  card, fieldInput, fieldLabel, formGrid, panelTitle, secondaryButton,
} from "@/features/global/ui-classes";
import { useLoad } from "@/features/global/use-load";
import { api } from "@/lib/client/api";
import FilamentInputs from "./FilamentInputs";
import { calculateHpp, costFields, initialCosts, type FilamentLine } from "./calculate";

const loadMaterials = (): Promise<Row[]> => api("materials");
const blankLine = (id: number): FilamentLine => ({ id, materialId: "", grams: "", pricePerKg: "" });

export default function HppPage() {
  const materials = useLoad(loadMaterials);
  const [inputs, setInputs] = useState(initialCosts);
  const [lines, setLines] = useState([blankLine(0)]);
  const nextLineId = useRef(1);
  const calculation = calculateHpp(lines, inputs);

  return (
    <>
      <PageHeading title="Kalkulator HPP" description="Simulasikan biaya produksi 3D print per batch dan per unit layak jual." />
      <PageFeedback error={materials.error ? `Harga filament tidak dapat dimuat. ${materials.error}` : ""} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <div className="grid min-w-0 gap-5">
          <section className={`${card} p-5 sm:p-6`}>
            <h2 className={panelTitle}>Bahan filament</h2>
            <p className="text-sm leading-relaxed text-muted">
              Gunakan total berat satu batch, termasuk support dan purge. Pilih filament untuk mengisi harga dari stok.
            </p>
            <FilamentInputs
              lines={lines}
              materials={materials.data ?? []}
              update={(id, patch) => setLines((previous) => previous.map((line) => line.id === id ? { ...line, ...patch } : line))}
              add={() => {
                const line = blankLine(nextLineId.current++);
                setLines((previous) => [...previous, line]);
              }}
              remove={(id) => setLines((previous) => previous.filter((line) => line.id !== id))}
            />
          </section>
          <section className={`${card} p-5 sm:p-6`}>
            <h2 className={panelTitle}>Biaya produksi</h2>
            <div className={formGrid}>
              {costFields.map(({ key, label, step }) => (
                <label key={key} className={fieldLabel}>
                  {label}
                  <input
                    className={fieldInput}
                    type="number"
                    step={step}
                    min={key === "quantity" ? 1 : 0}
                    placeholder={key === "quantity" ? undefined : "0"}
                    value={inputs[key]}
                    onChange={(event) => setInputs({ ...inputs, [key]: event.target.value })}
                  />
                </label>
              ))}
            </div>
          </section>
        </div>
        <section className={`${card} min-w-0 p-5 sm:p-6 xl:sticky xl:top-5`}>
          <h2 className={panelTitle}>Hasil simulasi</h2>
          {"error" in calculation ? (
            <p className="rounded-lg bg-error p-3 text-sm text-error-ink">{calculation.error}</p>
          ) : (
            <>
              <div className="mb-4 rounded-lg border-l-4 border-primary bg-highlight p-4 text-highlight-ink">
                <p className="mb-1 text-sm">HPP per unit</p>
                <output aria-live="polite" className="block text-3xl font-bold wrap-anywhere">
                  {rupiah(calculation.unitCost)}
                </output>
              </div>
              <dl className="divide-y divide-divider text-sm">
                {calculation.breakdown.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3 py-2.5">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-right font-semibold">{rupiah(value)}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 py-3 font-bold">
                  <dt>Total biaya batch</dt>
                  <dd className="text-right">{rupiah(calculation.total)}</dd>
                </div>
              </dl>
            </>
          )}
          <p className="mt-3 text-xs leading-relaxed text-muted">
            HPP per unit dibulatkan ke atas ke rupiah penuh. Untuk memakai hasilnya pada penjualan, masukkan nilainya di Data Produk.
          </p>
          <Link href="/products" className={secondaryButton}>Buka Data Produk</Link>
        </section>
      </div>
    </>
  );
}
