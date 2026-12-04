import type { Row } from "./types";

export function filterRows(rows: Row[], query: string) {
  const search = query.toLowerCase();
  return search
    ? rows.filter((row) =>
        Object.values(row).some((value) =>
          String(value ?? "").toLowerCase().includes(search),
        ),
      )
    : rows;
}
