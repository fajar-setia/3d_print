import { iconButton } from "@/features/global/ui-classes";
import { Layers3, LogOut, X } from "lucide-react";
import { nav } from "./nav";
import Link from "next/link";

export default function Sidebar({
  pathname,
  mobile,
  closeMenu,
  username,
  logout,
}: {
  pathname: string;
  mobile: boolean;
  closeMenu: () => void;
  username: string;
  logout: () => Promise<void>;
}) {
  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-[244px] flex-col bg-sidebar text-sidebar-ink motion-safe:transition-transform motion-safe:duration-200 ${mobile ? "" : "mobile:-translate-x-full"}`}>
        <div className="flex h-[88px] shrink-0 items-center gap-3 border-b border-sidebar-border px-6">
          <div className="grid size-[38px] place-items-center rounded-[11px] bg-brand text-surface shadow-brand">
            <Layers3 size={21} />
          </div>
          <div>
            <strong className="block text-surface">3D Sales</strong>
            <small className="mt-1 block text-[0.67rem] tracking-[0.12em] text-sidebar-caption">MANAGER</small>
          </div>
          <button
            className={`${iconButton} hidden! mobile:inline-grid!`}
            aria-label="Tutup menu"
            onClick={closeMenu}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="grid flex-1 content-start gap-[5px] px-[13px] py-[30px]" aria-label="Navigasi utama">
          {nav.map(([id, label, Icon]) => (
            <Link
              key={id}
              href={`/${id}`}
              className="flex items-center gap-3.5 rounded-[11px] px-4 py-3 text-left text-[0.9rem] font-semibold text-nav hover:bg-nav-active hover:text-surface aria-[current=page]:bg-nav-active aria-[current=page]:text-surface aria-[current=page]:inset-shadow-nav motion-safe:transition-[background-color,box-shadow] motion-safe:duration-[180ms]"
              aria-current={pathname === `/${id}` ? "page" : undefined}
              onNavigate={closeMenu}
            >
              <Icon size={19} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2.5 border-t border-sidebar-border p-[18px]">
          <div className="grid size-[35px] place-items-center rounded-[10px] bg-avatar font-bold text-surface">
            {String(username || "A")
              .slice(0, 1)
              .toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <strong className="block text-surface">{String(username || "Admin")}</strong>
            <small className="mt-1 block text-[0.67rem] tracking-[0.12em] text-sidebar-caption">Administrator</small>
          </div>
          <button
            className={`${iconButton} text-sidebar-action!`}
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
          className="fixed inset-0 z-20 hidden bg-mobile-overlay mobile:block"
          aria-label="Tutup menu"
          onClick={closeMenu}
        />
      )}
    </>
  );
}
