import {
  primaryButton,
  fieldLabel,
  fieldInput,
  errorAlert,
} from "@/features/global/ui-classes";
import BrandMark from "@/features/global/BrandMark";
import type { Session } from "./use-session";

export default function LoginScreen({ session }: { session: Session }) {
  const { login, setLogin, submitLogin, error, loading } = session;
  return (
    <main className="grid min-h-screen place-items-center bg-page p-4">
      <div className="w-full max-w-[400px] rounded-xl border border-panel-border bg-surface p-7 compact:p-5">
        <BrandMark className="mb-5" alt="BeLRa 3D Printing" />
        <h1 className="mb-2 text-[1.8rem] tracking-[-0.04em]">3D Sales Manager</h1>
        <p className="mb-5 text-[0.9rem] leading-[1.55] text-muted">
          Masuk untuk mengelola penjualan dan produksi 3D printing.
        </p>
        <form className="grid gap-4" onSubmit={submitLogin}>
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
