import { Plus } from "lucide-react";
import { configs } from "./configs";
import { nav } from "./nav";
import type { DashboardStore } from "./use-dashboard";

export default function PageHeading({ store }: { store: DashboardStore }) {
  const { section, startEdit, beginSale } = store;
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">3D SALES MANAGER</p>
        <h1>{nav.find((n) => n[0] === section)?.[1]}</h1>
        <p className="muted">
          {section === "dashboard"
            ? "Ringkasan aktivitas bisnis Anda."
            : section === "reports"
              ? "Pantau kinerja dan ekspor data penjualan."
              : section === "settings"
                ? "Atur identitas dan preferensi bisnis."
                : "Kelola data " +
                  nav.find((n) => n[0] === section)?.[1].toLowerCase() +
                  " Anda."}
        </p>
      </div>
      {configs[section] && (
        <button className="button primary" onClick={() => startEdit()}>
          <Plus size={18} />
          Tambah {configs[section]?.title}
        </button>
      )}
      {section === "sales" && (
        <button className="button primary" onClick={beginSale}>
          <Plus size={18} />
          Catat Penjualan
        </button>
      )}
    </div>
  );
}
