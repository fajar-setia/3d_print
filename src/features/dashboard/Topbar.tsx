import { Menu } from "lucide-react";
import { nav } from "./nav";
import type { DashboardStore } from "./use-dashboard";

export default function Topbar({ store }: { store: DashboardStore }) {
  const { section, setMobile } = store;
  return (
    <header className="topbar">
      <button
        className="icon-button mobile-only"
        aria-label="Buka menu"
        onClick={() => setMobile(true)}
      >
        <Menu />
      </button>
      <div>
        <span className="crumb">Workspace / </span>
        <strong>{nav.find((n) => n[0] === section)?.[1]}</strong>
      </div>
      <div className="top-date">
        {new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date())}
      </div>
    </header>
  );
}
