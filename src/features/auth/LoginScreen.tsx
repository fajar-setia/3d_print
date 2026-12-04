import {
  primaryButton,
  eyebrow,
  fieldLabel,
  fieldInput,
  errorAlert,
} from "@/features/global/ui-classes";
import { Layers3 } from "lucide-react";
import type { Session } from "./use-session";

export default function LoginScreen({ session }: { session: Session }) {
  const { login, setLogin, submitLogin, error, loading } = session;
  return (
    <main className="grid min-h-screen place-items-center bg-login bg-[radial-gradient(circle_at_80%_10%,var(--color-login-glow),transparent_35%)] p-[22px]">
      <div className="w-full max-w-[440px] rounded-[20px] border border-login-border bg-surface p-[42px] shadow-login">
        <div className="mb-[27px] grid size-[54px] place-items-center rounded-[17px] bg-brand text-surface shadow-brand">
          <Layers3 size={28} />
        </div>
        <p className={eyebrow}>ADMIN WORKSPACE</p>
        <h1 className="mb-2 text-[1.8rem] tracking-[-0.04em]">3D Sales Manager</h1>
        <p className="mb-[30px] text-[0.9rem] leading-[1.55] text-muted">
          Masuk untuk mengelola penjualan dan produksi 3D printing.
        </p>
        <form className="grid gap-[18px]" onSubmit={submitLogin}>
          <label className={fieldLabel}>
            Nama pengguna
            <input
              className={fieldInput}
              autoComplete="username"
              value={login.username}
              required
              onChange={(e) =>
                setLogin({ ...login, username: e.target.value })
              }
            />
          </label>
          <label className={fieldLabel}>
            Kata sandi
            <input
              className={fieldInput}
              type="password"
              autoComplete="current-password"
              value={login.password}
              required
              onChange={(e) =>
                setLogin({ ...login, password: e.target.value })
              }
            />
          </label>
          {error && (
            <div role="alert" className={errorAlert}>
              {error}
            </div>
          )}
          <button className={`${primaryButton} mt-2 w-full`} disabled={loading}>
            Masuk
          </button>
        </form>
      </div>
    </main>
  );
}
