"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import LoginScreen from "@/features/auth/LoginScreen";
import { useSession } from "@/features/auth/use-session";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const mobileClose = useRef<HTMLButtonElement>(null);
  const session = useSession();

  const restoreMobileFocus = useRef(false);
  const closeMenu = () => {
    restoreMobileFocus.current = true;
    setMobileOpen(false);
  };

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      if (restoreMobileFocus.current) {
        restoreMobileFocus.current = false;
        mobileToggle.current?.focus();
      }
      return;
    }

    mobileClose.current?.focus();
    const viewport = window.matchMedia("(max-width: 780px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (!event.matches) setMobileOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeMenu();
    };
    viewport.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      viewport.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  if (session.checking) {
    return <div className="grid min-h-screen place-items-center bg-page text-loading">Memuat aplikasi…</div>;
  }
  if (!session.user) return <LoginScreen session={session} />;

  return (
    <div className="flex min-h-screen bg-page text-ink">
      <Sidebar
        pathname={pathname}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        mobileClose={mobileClose}
        closeMenu={closeMenu}
        username={session.user.username}
        logout={() => {
          setMobileOpen(false);
          return session.logout();
        }}
      />
      <div className="min-w-0 flex-1" inert={mobileOpen}>
        <Topbar
          pathname={pathname}
          collapsed={collapsed}
          toggleSidebar={() => setCollapsed((value) => !value)}
          mobileOpen={mobileOpen}
          mobileToggle={mobileToggle}
          openMenu={() => setMobileOpen(true)}
        />
        <main className="mx-auto max-w-[1500px] px-6 pt-2 pb-12 mobile:px-4 mobile:py-4">
          {children}
        </main>
      </div>
    </div>
  );
}