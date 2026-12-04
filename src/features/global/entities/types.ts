import type { ComponentType, ReactNode } from "react";
import type { Row } from "../types";

export type FieldInputProps = {
  field: Field;
  value: unknown;
  onChange: (value: string) => void;
  references?: Row[];
  onBusyChange?: (busy: boolean) => void;
};

export type Field = {
  key: string;
  label: string;
  type?: string;
  required?: boolean;
  valueType?: "boolean";
  defaultValue?: string;
  help?: string;
  options?: { value: string; label: string }[];
  component?: ComponentType<FieldInputProps>;
};

export type EntityReferences = Record<string, Row[]>;

export type EntityConfig = {
  title: string;
  endpoint: string;
  description?: string;
  itemLabel?: string;
  fields: Field[];
  columns: [string, string][];
  renderCell?: (key: string, value: unknown) => ReactNode;
};
