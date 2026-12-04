import { useCallback, useState } from "react";
import { api } from "@/lib/client/api";
import { today } from "../format";
import { useLoad } from "../use-load";
import type { Summary } from "./types";

export function useSummary(status = "all") {
  const [period, setPeriod] = useState(() => {
    const date = today();
    return { from: date.slice(0, 8) + "01", to: date };
  });
  const loadSummary = useCallback(
    (): Promise<Summary> =>
      api(`reports/summary?from=${period.from}&to=${period.to}&status=${status}`),
    [period.from, period.to, status],
  );
  const { data, error, loading } = useLoad(loadSummary);
  return { period, setPeriod, summary: loading || error ? undefined : data, error, loading };
}

export type SummaryStore = ReturnType<typeof useSummary>;
