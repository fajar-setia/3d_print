import { Menu, PanelLeftClose, PanelLeftOpen, CalendarDays } from "lucide-react";
import type { Ref } from "react";
import { today } from "@/features/global/format";
import AccountMenu from "./AccountMenu";
import { nav } from "./nav";

export default function Topbar({
  pathname,
  collapsed,
  toggleSidebar,
  mobileOpen,
  mobileToggle,
  openMenu,
  username,
  logout,
}: {
  pathname: string;
  collapsed: boolean;
  toggleSidebar: () => void;
  mobileOpen: boolean;
  mobileToggle: Ref<HTMLButtonElement>;
  openMenu: () => void;
  username: string;
  logout: () => Promise<void>;
}) {
  const title = pathname === "/categories"
    ? "Kategori Produk"
    : nav.find(([id]) => `/${id}` === pathname)?.[1];
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = collapsed ? "Perluas sidebar" : "Lipat sidebar";

  return (
    <header className="flex h-16 items-center gap-3 border-b border-topbar-border bg-surface px-6 text-sm text-ink mobile:gap-2 mobile:px-4">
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
        className="hidden! size-11 shrink-0 place-items-center rounded-xl border border-panel-border bg-surface text-ink shadow-2xs mobile:inline-grid!"
        aria-label="Buka menu"
        aria-controls="workspace-sidebar"
        aria-expanded={mobileOpen}
        onClick={openMenu}
      >
        <Menu size={18} />
      </button>

      <span className="min-w-0 truncate font-semibold">{title}</span>

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 text-xs text-muted lg:flex">
          <CalendarDays size={15} aria-hidden="true" />
          <time dateTime={today()}>
            {new Intl.DateTimeFormat("id-ID", {
              timeZone: "Asia/Jakarta",
              day: "numeric",
              month: "short",
              year: "numeric",
            }).format(new Date())}
          </time>
        </div>
        <AccountMenu key={pathname} username={username} logout={logout} />
      </div>
    </header>
  );
}
