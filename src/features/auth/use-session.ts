import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "@/lib/client/api";

export function useSession() {
  const [user, setUser] = useState<{ username: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [login, setLogin] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("auth/me")
      .then((response) => {
        if (active) setUser(response.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const submitLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await api("auth/login", "POST", login);
      setUser(response.user);
      setLogin({ username: "", password: "" });
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api("auth/logout", "POST");
    } finally {
      setUser(null);
    }
  };

  return { user, checking, login, setLogin, submitLogin, logout, error, loading };
}

export type Session = ReturnType<typeof useSession>;
