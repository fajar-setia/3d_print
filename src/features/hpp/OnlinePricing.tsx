"use client";

import { useState } from "react";
import {
  ExternalLink,
  Store,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { rupiah } from "@/features/global/format";
import {
  calculateOnlinePrice,
  type OnlinePriceInputs,
} from "./calculate-online-price";

const fields = [
  {
    key: "price",
    label: "Harga jual per unit (Rp)",
    min: "0",
    hint: "Isi harga setelah diskon yang ditanggung toko.",
  },
  { key: "quantity", label: "Unit per pesanan", min: "1" },
  {
    key: "feePercent",
    label: "Potongan marketplace (%)",
    min: "0",
    hint: "Isi total potongan persentase sesuai toko dan produk.",
  },
  {
    key: "fixedCosts",
    label: "Biaya tetap per pesanan (Rp)",
    min: "0",
    hint: "Contohnya biaya proses pesanan atau ongkir yang ditanggung toko.",
  },
] as const;

export default function OnlinePricing({
  unitCost,
}: {
  unitCost: number | null;
}) {
  const [inputs, setInputs] = useState<OnlinePriceInputs>({
    quantity: "1",
    price: "",
    feePercent: "",
    fixedCosts: "",
  });
  const result =
    unitCost === null ? null : calculateOnlinePrice(unitCost, inputs);

  const isLoss =
    result && !("error" in result) && result.estimate
      ? result.estimate.profit < 0
      : false;
  const isProfit =
    result && !("error" in result) && result.estimate
      ? result.estimate.profit > 0
      : false;

  return (
    <section
      id="harga-jual-online"
      className="mt-5 scroll-mt-4 rounded-3xl bg-surface p-5 shadow-2xs transition-all duration-300 sm:p-6"
      aria-labelledby="online-pricing-title"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-control text-ink">
            <Store size={18} />
          </span>
          <div>
            <h2
              id="online-pricing-title"
              className="mb-0.5 text-base font-extrabold text-ink"
            >
              Simulasi harga jual online
            </h2>
            <p className="mb-0 text-xs text-muted">
              HPP per unit{" "}
              <strong className="font-bold text-ink">
                {unitCost === null
                  ? "menunggu perhitungan yang valid"
                  : rupiah(unitCost)}
              </strong>
              . Biaya yang dikosongkan dihitung nol.
            </p>
          </div>
        </div>

        <a
          href="https://seller.shopee.co.id/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-input-border/80 bg-control px-4 py-2 text-xs font-bold text-ink transition-all duration-150 hover:-translate-y-0.5 hover:bg-icon-hover/70"
        >
          <span>Buka Shopee Seller Centre</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* Form Input */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map(({ key, label, min, ...field }) => (
            <label
              className="flex flex-col gap-1.5 text-xs font-bold text-ink"
              key={key}
            >
              <span>{label}</span>
              <input
                className="w-full rounded-2xl border border-transparent bg-control px-4 py-2.5 text-xs font-semibold tabular-nums text-ink placeholder:text-muted transition-all duration-150 focus:border-input-focus focus:bg-surface focus:ring-2 focus:ring-input-ring"
                type={key === "feePercent" ? "text" : "number"}
                inputMode={key === "feePercent" ? "decimal" : "numeric"}
                min={key === "feePercent" ? undefined : min}
                step={key === "feePercent" ? undefined : "1"}
                placeholder="0"
                value={inputs[key]}
                onChange={(event) =>
                  setInputs({ ...inputs, [key]: event.target.value })
                }
              />
              {"hint" in field && (
                <span className="text-[11px] font-normal leading-relaxed text-muted">
                  {field.hint}
                </span>
              )}
            </label>
          ))}
        </div>

        {/* Kartu Ringkasan Estimasi */}
        <div
          className="rounded-2xl border border-panel-border bg-control p-5 text-xs transition-colors duration-300"
          aria-live="polite"
        >
          {!result ? (
            <p className="mb-0 py-6 text-center font-medium text-muted">
              Periksa input HPP untuk melihat estimasi.
            </p>
          ) : "error" in result ? (
            <p className="mb-0 rounded-xl bg-error p-3 font-semibold text-danger-ink">
              {result.error}
            </p>
          ) : (
            <dl className="grid gap-2.5 tabular-nums">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-surface px-3.5 py-3 font-extrabold text-ink shadow-2xs">
                <dt>Harga impas per unit</dt>
                <dd className="text-right text-sm">
                  {rupiah(result.minimumUnitPrice)}
                </dd>
              </div>

              {result.estimate && (
                <>
                  <div className="divide-y divide-gray-200/70 px-1">
                    {[
                      ["Potongan marketplace", result.estimate.fee],
                      [
                        "Penerimaan setelah potongan & biaya",
                        result.estimate.net,
                      ],
                      ["HPP pesanan", result.estimate.productionCost],
                    ].map(([label, amount]) => (
                      <div
                        className="flex items-center justify-between gap-3 py-2.5 text-muted"
                        key={label}
                      >
                        <dt className="font-medium">{label}</dt>
                        <dd className="text-right font-bold text-ink">
                          {rupiah(amount)}
                        </dd>
                      </div>
                    ))}
                  </div>

                  {/* Highlight Laba / Rugi */}
                  <div
                    className={`mt-1 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 font-extrabold transition-all duration-300 ${
                      isLoss
                        ? "border-danger-ink/25 bg-error text-danger-ink"
                        : isProfit
                          ? "border-success-ink/25 bg-success text-success-ink"
                          : "border-input-border bg-surface text-ink"
                    }`}
                  >
                    <dt className="flex items-center gap-2">
                      {isLoss ? (
                        <TrendingDown size={16} className="shrink-0" />
                      ) : (
                        <TrendingUp size={16} className="shrink-0" />
                      )}
                      <span>
                        {isLoss
                          ? "Estimasi rugi per pesanan"
                          : "Estimasi laba per pesanan"}
                      </span>
                    </dt>
                    <dd className="text-right text-sm">
                      {rupiah(Math.abs(result.estimate.profit))}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}