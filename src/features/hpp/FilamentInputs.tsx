import { Plus, Trash2 } from "lucide-react";
import type { Row } from "@/features/global/types";
import { fieldInput, fieldLabel, iconButton, secondaryButton } from "@/features/global/ui-classes";
import type { FilamentLine } from "./calculate";

export default function FilamentInputs({ lines, materials, update, add, remove }: {
  lines: FilamentLine[];
  materials: Row[];
  update: (id: number, patch: Partial<FilamentLine>) => void;
  add: () => void;
  remove: (id: number) => void;
}) {
  return (
    <div className="grid gap-3">
      {lines.map((line, index) => (
        <fieldset key={line.id} className="@container min-w-0 rounded-xl border border-panel-border bg-surface-muted p-3">
          <legend className="px-2 text-sm font-bold text-highlight-ink">Filament {index + 1}</legend>
          <div className="grid grid-cols-2 items-end gap-3 @lg:grid-cols-[minmax(0,1.5fr)_1fr_1fr_auto]">
            <label className={`${fieldLabel} col-span-full @lg:col-span-1`}>
              Bahan
              <select
                className={fieldInput}
                value={line.materialId}
                onChange={(event) => {
                  const materialId = event.target.value;
                  const material = materials.find((row) => String(row.id) === materialId);
                  update(line.id, { materialId, pricePerKg: material ? String(material.price_per_kg) : "" });
                }}
              >
                <option value="">Isi harga manual</option>
                {materials.map((row) => (
                  <option key={String(row.id)} value={String(row.id)}>
                    {[row.name, row.brand, row.color].filter(Boolean).join(" · ")}
                  </option>
                ))}
              </select>
            </label>
            <label className={fieldLabel}>
              Berat (gram)
              <input className={fieldInput} type="number" min="0" step="0.01" value={line.grams}
                onChange={(event) => update(line.id, { grams: event.target.value })} />
            </label>
            <label className={fieldLabel}>
              Harga (Rp/kg)
              <input className={fieldInput} type="number" min="0" step="1" value={line.pricePerKg}
                onChange={(event) => update(line.id, { pricePerKg: event.target.value })} />
            </label>
            {lines.length > 1 && (
              <button
                type="button"
                className={`${iconButton} mr-0.5 mb-0.5 justify-self-end text-danger! col-span-full @lg:col-span-1`}
                aria-label={`Hapus filament ${index + 1}`}
                onClick={() => remove(line.id)}
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
        </fieldset>
      ))}
      <button type="button" className={`${secondaryButton} justify-self-start`} onClick={add}>
        <Plus size={17} /> Tambah bahan
      </button>
    </div>
  );
}
