import { today } from "../format";
import type { Field } from "./types";

function defaultValue(field: Field) {
  if (field.defaultValue !== undefined) return field.defaultValue;
  if (field.type === "date") return today();
  if (field.type === "number" || field.type === "checkbox") return "0";
  return "";
}

export function fieldDefaults(fields: Field[]) {
  return Object.fromEntries(fields.map((field) => [field.key, defaultValue(field)]));
}

export function entityPayload(fields: Field[], form: Record<string, string>) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = form[field.key] ?? "";
      if (field.type === "number" || field.type === "reference") {
        return [field.key, value === "" ? null : Number(value)];
      }
      if (field.type === "checkbox" || field.valueType === "boolean") {
        return [field.key, value === "1"];
      }
      return [field.key, value];
    }),
  );
}
