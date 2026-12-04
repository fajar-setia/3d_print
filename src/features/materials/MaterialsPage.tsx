"use client";

import EntityPage from "@/features/global/entities/EntityPage";
import { useEntities } from "@/features/global/entities/use-entities";
import { materialsConfig } from "./config";

export default function MaterialsPage() {
  const store = useEntities(materialsConfig);
  return <EntityPage store={store} />;
}
