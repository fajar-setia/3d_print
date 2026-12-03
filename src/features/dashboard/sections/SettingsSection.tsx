import { Save } from "lucide-react";
import { api } from "@/lib/client/api";
import type { DashboardStore } from "../use-dashboard";

export default function SettingsSection({ store }: { store: DashboardStore }) {
  const { settings, setSettings, notify, setError } = store;
  return (
    <form
      className="card panel settings-form"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await api("settings", "PUT", settings);
          notify("Pengaturan disimpan");
        } catch (e) {
          setError((e as Error).message);
        }
      }}
    >
      <h2>Profil bisnis</h2>
      <div className="form-grid">
        {[
          ["business_name", "Nama bisnis"],
          ["currency", "Mata uang"],
          ["timezone", "Zona waktu"],
          ["invoice_prefix", "Awalan nomor transaksi"],
        ].map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              value={String(
                settings[key] ??
                  (key === "currency"
                    ? "IDR"
                    : key === "timezone"
                      ? "Asia/Jakarta"
                      : ""),
              )}
              onChange={(e) =>
                setSettings({ ...settings, [key]: e.target.value })
              }
            />
          </label>
        ))}
      </div>
      <div className="form-actions">
        <button className="button primary">
          <Save size={17} />
          Simpan pengaturan
        </button>
      </div>
    </form>
  );
}
