import { ChevronDown, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

export default function AccountMenu({ username, logout }: {
  username: string;
  logout: () => Promise<void>;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const close = () => {
    if (details.current) details.current.open = false;
  };

  return (
    <details
      ref={details}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.stopPropagation();
          close();
          trigger.current?.focus();
        }
      }}
    >
      <summary
        ref={trigger}
        aria-label={`Akun ${username}`}
        className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-2 hover:bg-secondary [&::-webkit-details-marker]:hidden"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-avatar font-bold text-on-accent" aria-hidden="true">
          {Array.from(username)[0]?.toLocaleUpperCase("id-ID") || "A"}
        </span>
        <span className="max-w-32 truncate font-semibold mobile:hidden">{username}</span>
        <ChevronDown className="text-muted" size={14} aria-hidden="true" />
      </summary>
      <div className="absolute top-full right-0 z-20 mt-2 w-52 rounded-xl border border-panel-border bg-surface p-1.5 shadow-menu">
        <div className="border-b border-divider px-3 py-2">
          <p className="mb-0 break-all text-sm font-semibold">{username}</p>
          <p className="mb-0 text-xs text-muted">Administrator</p>
        </div>
        <Link href="/settings" onClick={close} className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:bg-secondary">
          <Settings size={16} aria-hidden="true" /> Pengaturan
        </Link>
        <button type="button" className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-danger-ink hover:bg-error" onClick={() => { close(); void logout().catch(() => {}); }}>
          <LogOut size={16} aria-hidden="true" /> Keluar
        </button>
      </div>
    </details>
  );
}
