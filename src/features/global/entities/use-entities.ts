import { useCallback, useState, type FormEvent } from "react";
import { api } from "@/lib/client/api";
import { filterRows } from "../filter-rows";
import type { Row } from "../types";
import { useFeedback } from "../use-feedback";
import { useLoad } from "../use-load";
import { entityPayload, fieldDefaults } from "./form";
import type { EntityConfig, EntityReferences } from "./types";

const emptyReferences = async (): Promise<EntityReferences> => ({});

export function useEntities(config: EntityConfig, loadReferences = emptyReferences) {
  const fetchRows = useCallback((): Promise<Row[]> => api(config.endpoint), [config.endpoint]);
  const rows = useLoad(fetchRows);
  const references = useLoad(loadReferences);
  const { error, setError, notice, notify } = useFeedback();
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const reload = async () => {
    await Promise.all([rows.reload(), references.reload()]);
  };

  const startEdit = (row?: Row) => {
    const defaults = fieldDefaults(config.fields);
    setEditing(row ?? {});
    setForm(
      Object.fromEntries(
        config.fields.map((field) => [field.key, String(row?.[field.key] ?? defaults[field.key])]),
      ),
    );
  };

  const saveEntity = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api(
        config.endpoint + (editing?.id ? "/" + editing.id : ""),
        editing?.id ? "PUT" : "POST",
        entityPayload(config.fields, form),
      );
      setEditing(null);
      await reload();
      notify("Data berhasil disimpan");
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const archive = async (row: Row) => {
    if (!confirm(`Arsipkan ${String(row.name || row.description)}?`)) return;
    setError("");
    try {
      await api(`${config.endpoint}/${row.id}`, "DELETE");
      await reload();
      notify("Data berhasil diarsipkan");
    } catch (error) {
      setError((error as Error).message);
    }
  };

  return {
    config,
    references: references.data ?? {},
    filtered: filterRows(rows.data ?? [], query),
    loading: rows.loading || references.loading || saving,
    error: error || rows.error || references.error,
    notice,
    query,
    setQuery,
    editing,
    setEditing,
    form,
    setForm,
    startEdit,
    saveEntity,
    archive,
    reload,
  };
}

export type EntityStore = ReturnType<typeof useEntities>;
