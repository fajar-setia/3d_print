"use client";

import { useState } from "react";
import EntityPage from "@/features/global/entities/EntityPage";
import { useEntities } from "@/features/global/entities/use-entities";
import type { Row } from "@/features/global/types";
import { secondaryButton } from "@/features/global/ui-classes";
import { materialsConfig } from "./config";
import StockDialog from "./StockDialog";

export default function MaterialsPage() {
  const store = useEntities(materialsConfig);
  const [material, setMaterial] = useState<Row | null>(null);

  return (
    <>
      <EntityPage
        store={store}
        rowActions={(row) => (
          <button
            type="button"
            className={`${secondaryButton} mr-2`}
            aria-label={`Kelola stok ${row.name}`}
            onClick={() => setMaterial(row)}
          >
            Kelola stok
          </button>
        )}
      />
      {material && (
        <StockDialog
          material={material}
          close={() => setMaterial(null)}
          onChange={store.reload}
        />
      )}
    </>
  );
}
