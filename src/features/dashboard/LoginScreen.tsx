import { Layers3 } from "lucide-react";
import type { DashboardStore } from "./use-dashboard";

export default function LoginScreen({ store }: { store: DashboardStore }) {
  const { login, setLogin, submitLogin, error, loading } = store;
  return (
    <main className="login-shell">
      <div className="login-card">
        <div className="brand-mark">
          <Layers3 size={28} />
        </div>
        <p className="eyebrow">ADMIN WORKSPACE</p>
        <h1>3D Sales Manager</h1>
        <p className="muted">
          Masuk untuk mengelola penjualan dan produksi 3D printing.
        </p>
        <form onSubmit={submitLogin}>
          <label>
            Nama pengguna
            <input
              autoComplete="username"
              value={login.username}
              required
              onChange={(e) =>
                setLogin({ ...login, username: e.target.value })
              }
            />
          </label>
          <label>
            Kata sandi
            <input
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
            <div role="alert" className="alert error">
              {error}
            </div>
          )}
          <button className="button primary full" disabled={loading}>
            Masuk
          </button>
        </form>
      </div>
    </main>
  );
}
