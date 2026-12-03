import { Layers3, LogOut, X } from "lucide-react";
import { nav } from "./nav";
import type { DashboardStore } from "./use-dashboard";

export default function Sidebar({ store }: { store: DashboardStore }) {
  const { section, changeSection, mobile, setMobile, user, logout } = store;
  return (
    <>
      <aside className={"sidebar " + (mobile ? "open" : "")}>
        <div className="side-head">
          <div className="brand-mark small">
            <Layers3 size={21} />
          </div>
          <div>
            <strong>3D Sales</strong>
            <small>MANAGER</small>
          </div>
          <button
            className="icon-button mobile-only"
            aria-label="Tutup menu"
            onClick={() => setMobile(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Navigasi utama">
          {nav.map(([id, label, Icon]) => (
            <a
              key={id}
              href={id === "dashboard" ? "/dashboard" : `/${id}`}
              className={"nav-item " + (section === id ? "selected" : "")}
              onClick={(event) => { event.preventDefault(); changeSection(id); }}
            >
              <Icon size={19} />
              {label}
            </a>
          ))}
        </nav>
        <div className="side-footer">
          <div className="user-avatar">
            {String(user?.username || "A")
              .slice(0, 1)
              .toUpperCase()}
          </div>
          <div>
            <strong>{String(user?.username || "Admin")}</strong>
            <small>Administrator</small>
          </div>
          <button
            className="icon-button"
            aria-label="Keluar"
            title="Keluar"
            onClick={logout}
          >
            <LogOut size={19} />
          </button>
        </div>
      </aside>
      {mobile && (
        <button
          className="mobile-overlay"
          aria-label="Tutup menu"
          onClick={() => setMobile(false)}
        />
      )}
    </>
  );
}
