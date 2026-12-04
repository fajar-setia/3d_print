"use client";

import {
  primaryButton,
  panelTitle,
  panel,
  fieldLabel,
  fieldInput,
  formGrid,
  formActions,
} from "@/features/global/ui-classes";
import { useState } from "react";
import { Save } from "lucide-react";
import PageFeedback from "@/features/global/PageFeedback";
import PageHeading from "@/features/global/PageHeading";
import type { Row } from "@/features/global/types";
import { useFeedback } from "@/features/global/use-feedback";
import { useLoad } from "@/features/global/use-load";
import { api } from "@/lib/client/api";

const loadSettings = (): Promise<Row> => api("settings");

export default function SettingsPage() {
  const { data, error: loadError } = useLoad(loadSettings);
  const { error, setError, notice, notify } = useFeedback();
  const [draft, setDraft] = useState<Row>();
  const settings = { ...data, ...draft };
  return (
    <>
      <PageHeading title="Pengaturan" description="Atur identitas dan preferensi bisnis." />
      <PageFeedback error={error || loadError} notice={notice} />
      <form
        className={`${panel} max-w-[750px]`}
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          try {
            await api("settings", "PUT", settings);
            notify("Pengaturan disimpan");
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      >
        <h2 className={panelTitle}>Profil bisnis</h2>
        <div className={formGrid}>
          {[
            ["business_name", "Nama bisnis"],
            ["currency", "Mata uang"],
            ["timezone", "Zona waktu"],
            ["invoice_prefix", "Awalan nomor transaksi"],
          ].map(([key, label]) => (
            <label className={fieldLabel} key={key}>
              {label}
              <input
                className={fieldInput}
                value={String(
                  settings[key] ??
                    (key === "currency"
                      ? "IDR"
                      : key === "timezone"
                        ? "Asia/Jakarta"
                        : ""),
                )}
                onChange={(e) =>
                  setDraft({ ...draft, [key]: e.target.value })
                }
              />
            </label>
          ))}
        </div>
        <div className={formActions}>
          <button className={primaryButton}>
            <Save size={17} />
            Simpan pengaturan
          </button>
        </div>
      </form>
    </>
  );
}
