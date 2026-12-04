import sidebarLogo from "@/assets/logo/logo_putih.jpeg";
import { iconButton } from "@/features/global/ui-classes";
import { ArrowUpRight, Calculator, X } from "lucide-react";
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
}: {
  pathname: string;
  collapsed: boolean;
  mobileOpen: boolean;
  mobileClose: Ref<HTMLButtonElement>;
  closeMenu: () => void;
}) {
  const labelVisibility = collapsed
    ? "hidden mobile:block"
    : "motion-safe:animate-sidebar-label";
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
            className={`${iconButton} absolute right-2 hidden! text-sidebar-ink! hover:bg-sidebar-hover! mobile:inline-grid!`}
            aria-label="Tutup menu"
            onClick={closeMenu}
          >
            <X size={20} />
          </button>
        </div>

        <nav
          className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3.5 pt-2.5 pb-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Navigasi utama"
        >
          {nav.filter(([id]) => id !== "hpp").map(([id, label, Icon]) => (
            <Link
              key={id}
              href={`/${id}`}
              className={`flex min-h-11 shrink-0 items-center gap-3.5 rounded-xl py-2.5 text-sm font-semibold text-nav hover:bg-sidebar-hover hover:text-sidebar-ink motion-safe:transition-colors motion-safe:duration-150 aria-[current]:bg-nav-active aria-[current]:font-bold aria-[current]:text-nav-active-ink mobile:justify-start mobile:px-4 ${collapsed ? "justify-center px-0" : "px-4"}`}
              aria-label={label}
              aria-current={
                pathname === `/${id}`
                  ? "page"
                  : activePath === `/${id}`
                    ? "location"
                    : undefined
              }
              title={collapsed ? label : undefined}
              onNavigate={() => {
                if (mobileOpen) closeMenu();
              }}
            >
              <Icon size={20} className="shrink-0" aria-hidden="true" />
              <span className={`truncate ${labelVisibility}`}>{label}</span>
            </Link>
          ))}

          <Link
            href="/hpp"
            aria-label="Estimasi HPP"
            aria-current={pathname === "/hpp" ? "page" : undefined}
            title={collapsed ? "Estimasi HPP" : undefined}
            onNavigate={() => {
              if (mobileOpen) closeMenu();
            }}
            className={`group mt-auto flex min-h-11 shrink-0 items-center gap-3 rounded-2xl bg-primary text-on-accent shadow-xs hover:bg-primary-hover motion-safe:transition-colors motion-safe:duration-150 ${collapsed ? "justify-center p-1.5 mobile:justify-start mobile:p-3.5" : "p-3.5"}`}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sidebar text-primary">
              <Calculator size={20} aria-hidden="true" />
            </span>
            <span className={`min-w-0 flex-1 ${labelVisibility}`}>
              <span className="block truncate text-sm font-extrabold leading-tight">Estimasi HPP</span>
              <span className="mt-0.5 block truncate text-xs font-medium text-on-accent/80">Hitung biaya &amp; waktu</span>
            </span>
            <span className={`grid size-7 shrink-0 place-items-center rounded-full bg-surface text-on-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 ${collapsed ? "hidden mobile:grid" : ""}`}>
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </Link>
        </nav>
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
