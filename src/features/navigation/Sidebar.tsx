import sidebarLogo from "@/assets/logo/logo_putih.jpeg";
import { iconButton } from "@/features/global/ui-classes";
import { ArrowUpRight, Calculator, LogOut, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Ref } from "react";
import { nav } from "./nav";

export default function Sidebar({
  pathname,
  collapsed,
  mobileOpen,
  mobileClose,
  closeMenu,
  username,
  logout,
}: {
  pathname: string;
  collapsed: boolean;
  mobileOpen: boolean;
  mobileClose: Ref<HTMLButtonElement>;
  closeMenu: () => void;
  username: string;
  logout: () => Promise<void>;
}) {
  const labelVisibility = collapsed ? "hidden mobile:block" : "motion-safe:animate-sidebar-label";
  const activePath = pathname === "/categories" ? "/products" : pathname;

  return (
    <>
      <aside
        id="workspace-sidebar"
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen || undefined}
        aria-label={mobileOpen ? "Menu utama" : undefined}
        className={`sticky top-0 z-30 flex h-dvh shrink-0 flex-col bg-sidebar text-sidebar-ink motion-safe:mobile:transition-[translate,visibility] motion-safe:mobile:duration-[240ms] motion-safe:mobile:ease-ui mobile:fixed mobile:inset-y-0 mobile:left-0 mobile:w-64 ${collapsed ? "w-20" : "w-64"} ${mobileOpen ? "" : "mobile:invisible mobile:-translate-x-full"}`}
      >
        <div className="relative flex h-16 shrink-0 items-center justify-center">
          <Link
            href="/dashboard"
            className={`flex h-14 shrink-0 items-center overflow-hidden rounded-md mobile:w-[136px] ${collapsed ? "w-11" : "w-[136px]"}`}
            aria-label="BeLRa 3D Printing, Dashboard"
            onNavigate={() => {
              if (mobileOpen) closeMenu();
            }}
          >
            <Image
              src={sidebarLogo}
              alt=""
              width={136}
              height={56}
              className="h-auto w-[136px] max-w-none shrink-0 mix-blend-lighten"
            />
          </Link>

          <button
            ref={mobileClose}
            type="button"
            className={`${iconButton} absolute right-2 hidden! text-white hover:bg-white/10 mobile:inline-grid!`}
            aria-label="Tutup menu"
            onClick={closeMenu}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links: Lebih rapat (gap-1, py-2) agar muat 1 layar tanpa scroll */}
        <nav
          className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3.5 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Navigasi utama"
        >
          {nav.map(([id, label, Icon]) => (
            <Link
              key={id}
              href={`/${id}`}
              className={`flex min-h-9.5 items-center gap-3 rounded-xl py-2 text-[13px] font-semibold text-nav hover:bg-white/8 hover:text-white motion-safe:transition-all motion-safe:duration-150 aria-[current]:bg-nav-active aria-[current]:font-bold aria-[current]:text-nav-active-ink aria-[current]:shadow-xs mobile:justify-start mobile:px-3.5 ${collapsed ? "justify-center px-0" : "px-3.5"}`}
              aria-label={label}
              aria-current={pathname === `/${id}` ? "page" : activePath === `/${id}` ? "location" : undefined}
              title={collapsed ? label : undefined}
              onNavigate={() => {
                if (mobileOpen) closeMenu();
              }}
            >
              <Icon size={18} className="shrink-0" aria-hidden="true" />
              <span className={`truncate ${labelVisibility}`}>{label}</span>
            </Link>
          ))}
        </nav>

        {/* Kartu Aksi Cepat Kalkulator HPP (Versi Compact Horizontal) */}
        {!collapsed && (
          <Link
            href="/hpp"
            onNavigate={() => {
              if (mobileOpen) closeMenu();
            }}
            className="group mx-3.5 mb-2.5 flex items-center gap-2.5 rounded-2xl bg-[#CEF17B] p-2.5 text-[#1E1F26] transition hover:brightness-95 mobile:flex"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#1E1F26] text-[#CEF17B]">
              <Calculator size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="mb-0 truncate text-xs font-extrabold leading-tight">
                Estimasi HPP
              </p>
              <p className="mb-0 truncate text-[10px] font-medium text-[#1E1F26]/75">
                Hitung biaya & waktu
              </p>
            </div>
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[#1E1F26] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight size={13} />
            </span>
          </Link>
        )}

        {/* User Profile & Logout */}
        <div className={`flex shrink-0 items-center gap-2.5 border-t border-sidebar-border px-3.5 py-2.5 mobile:justify-start ${collapsed ? "justify-center" : ""}`}>
          <div className={`size-8 shrink-0 items-center justify-center rounded-full bg-[#CEF17B] text-xs font-extrabold text-[#1E1F26] ${collapsed ? "hidden mobile:flex" : "flex"}`}>
            {(username || "A").slice(0, 1).toUpperCase()}
          </div>
          <div className={`min-w-0 flex-1 ${labelVisibility}`}>
            <strong className="block truncate text-xs font-bold text-white">{username || "Admin"}</strong>
            <small className="block text-[10px] text-sidebar-caption">Administrator</small>
          </div>
          <button
            type="button"
            className="grid size-8 shrink-0 place-items-center rounded-xl text-nav transition hover:bg-white/10 hover:text-white"
            aria-label="Keluar"
            title="Keluar"
            onClick={logout}
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      <button
        type="button"
        className={`fixed inset-0 z-20 hidden bg-mobile-overlay backdrop-blur-xs motion-safe:transition-[opacity,visibility] motion-safe:duration-200 mobile:block ${mobileOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"}`}
        aria-label="Tutup menu"
        tabIndex={-1}
        onClick={closeMenu}
      />
    </>
  );
}
