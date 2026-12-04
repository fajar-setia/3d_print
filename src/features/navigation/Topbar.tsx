import { iconButton } from "@/features/global/ui-classes";
import { Menu } from "lucide-react";
import { nav } from "./nav";

export default function Topbar({
  pathname,
  openMenu,
}: {
  pathname: string;
  openMenu: () => void;
}) {
  return (
    <header className="flex h-[74px] items-center justify-between border-b border-topbar-border bg-surface px-[38px] text-[0.88rem] mobile:px-5">
      <button
        className={`${iconButton} hidden! mobile:inline-grid!`}
        aria-label="Buka menu"
        onClick={openMenu}
      >
        <Menu />
      </button>
      <div>
        <span className="text-breadcrumb">Workspace / </span>
        <strong>{nav.find((n) => `/${n[0]}` === pathname)?.[1]}</strong>
      </div>
      <div className="text-muted mobile:hidden">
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
