import { Menu, PanelLeftClose, PanelLeftOpen, CalendarDays } from "lucide-react";
import type { Ref } from "react";
import { nav } from "./nav";

export default function Topbar({
  pathname,
  collapsed,
  toggleSidebar,
  mobileOpen,
  mobileToggle,
  openMenu,
}: {
  pathname: string;
  collapsed: boolean;
  toggleSidebar: () => void;
  mobileOpen: boolean;
  mobileToggle: Ref<HTMLButtonElement>;
  openMenu: () => void;
}) {
  const title = pathname === "/categories"
    ? "Kategori Produk"
    : nav.find(([id]) => `/${id}` === pathname)?.[1];
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = collapsed ? "Perluas sidebar" : "Lipat sidebar";

  return (
    <header className="flex h-16 items-center gap-3 bg-page px-6 text-sm text-ink mobile:px-4">
      <button
        type="button"
        className="grid size-9 shrink-0 place-items-center rounded-xl border border-panel-border bg-surface text-ink shadow-2xs transition hover:bg-secondary mobile:hidden"
        aria-label={toggleLabel}
        title={toggleLabel}
        aria-controls="workspace-sidebar"
        aria-expanded={!collapsed}
        onClick={toggleSidebar}
      >
        <ToggleIcon size={18} />
      </button>
      <button
        ref={mobileToggle}
        type="button"
        className="hidden! size-9 shrink-0 place-items-center rounded-xl border border-panel-border bg-surface text-ink shadow-2xs mobile:inline-grid!"
        aria-label="Buka menu"
        aria-controls="workspace-sidebar"
        aria-expanded={mobileOpen}
        onClick={openMenu}
      >
        <Menu size={18} />
      </button>

      <span className="text-base font-bold tracking-tight text-ink">{title}</span>

      <div className="ml-auto flex items-center gap-2 rounded-full border border-panel-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-muted shadow-2xs mobile:hidden">
        <CalendarDays size={14} className="text-ink" />
        <span>
          {new Intl.DateTimeFormat("id-ID", {
            timeZone: "Asia/Jakarta",
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(new Date())}
        </span>
      </div>
    </header>
  );
}