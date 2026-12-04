import { useCallback, useEffect, useRef, useState } from "react";

export function useLoad<T>(request: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const version = useRef(0);

  const reload = useCallback(async () => {
    const current = ++version.current;
    setLoading(true);
    setError("");
    try {
      const result = await request();
      if (current === version.current) setData(result);
    } catch (error) {
      if (current === version.current) setError((error as Error).message);
    } finally {
      if (current === version.current) setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    void reload();
    return () => {
      version.current += 1;
    };
  }, [reload]);

  return { data, loading, error, reload };
}
