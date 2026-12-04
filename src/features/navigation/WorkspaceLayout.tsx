"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import LoginScreen from "@/features/auth/LoginScreen";
import { useSession } from "@/features/auth/use-session";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobile, setMobile] = useState(false);
  const session = useSession();
  const closeMenu = () => setMobile(false);

  useEffect(() => {
    setMobile(false);
  }, [pathname]);

  if (session.checking) return <div className="grid min-h-screen place-items-center text-loading">Memuat aplikasi…</div>;
  if (!session.user) return <LoginScreen session={session} />;

  return (
    <div className="flex min-h-screen">
      <Sidebar
        pathname={pathname}
        mobile={mobile}
        closeMenu={closeMenu}
        username={session.user.username}
        logout={() => {
          closeMenu();
          return session.logout();
        }}
      />
      <div className="ml-[244px] min-w-0 flex-1 mobile:ml-0">
        <Topbar pathname={pathname} openMenu={() => setMobile(true)} />
        <main className="mx-auto max-w-[1500px] px-[38px] pt-9 pb-[70px] mobile:px-[18px] mobile:py-[25px]">{children}</main>
      </div>
    </div>
  );
}
