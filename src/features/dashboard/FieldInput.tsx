import type { Field, Row } from "./types";

export default function FieldInput({
  field,
  value,
  onChange,
  categories = [],
}: {
  field: Field;
  value: unknown;
  onChange: (v: string) => void;
  categories?: Row[];
}) {
  if (field.type === "checkbox")
    return (
      <>
        <input
          type="checkbox"
          checked={String(value) === "1"}
          onChange={(e) => onChange(e.target.checked ? "1" : "0")}
        />
        <span className="field-help">
          Centang jika biaya ini sudah masuk biaya produksi item. Laporan tidak
          akan menguranginya dua kali.
        </span>
      </>
    );
  const opts = ["category", "expense-category", "sale", "product"].includes(
    field.type || "",
  )
    ? categories.map((c) => ({
        value: String(c.id),
        label: String(c.name ?? c.number),
      }))
    : field.options;
  if (opts)
    return (
      <select
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
        required={field.required}
      >
        <option value="">Pilih {field.label.toLowerCase()}</option>
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  if (["description", "notes"].includes(field.key))
    return (
      <textarea
        rows={3}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  return (
    <input
      type={field.type || "text"}
      min={field.type === "number" ? 0 : undefined}
      step={field.type === "number" ? 1 : undefined}
      value={String(value ?? "")}
      required={field.required}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
