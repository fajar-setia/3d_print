import { fieldInput, fieldHelp } from "@/features/global/ui-classes";
import type { FieldInputProps } from "./types";

export default function FieldInput({
  field,
  value,
  onChange,
  references = [],
}: FieldInputProps) {
  if (field.type === "checkbox")
    return (
      <>
        <input
          className="col-start-2 row-start-1 size-[18px] accent-primary"
          type="checkbox"
          checked={String(value) === "1"}
          onChange={(e) => onChange(e.target.checked ? "1" : "0")}
        />
        {field.help && (
          <span className={`${fieldHelp} col-span-full row-start-2`}>
            {field.help}
          </span>
        )}
      </>
    );
  const opts = field.type === "reference"
    ? references.map((c) => ({
        value: String(c.id),
        label: String(c.name ?? c.number),
      }))
    : field.options;
  if (opts)
    return (
      <select
        className={fieldInput}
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
  if (field.type === "textarea")
    return (
      <textarea
        className={`${fieldInput} resize-y`}
        rows={3}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  return (
    <input
      className={fieldInput}
      type={field.type || "text"}
      min={field.type === "number" ? 0 : undefined}
      step={field.type === "number" ? 1 : undefined}
      value={String(value ?? "")}
      required={field.required}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
