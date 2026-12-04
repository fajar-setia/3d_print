"use client";

import EntityPage from "@/features/global/entities/EntityPage";
import { useEntities } from "@/features/global/entities/use-entities";
import { categoriesConfig } from "./config";

export default function CategoriesPage() {
  const store = useEntities(categoriesConfig);
  return <EntityPage store={store} />;
}
