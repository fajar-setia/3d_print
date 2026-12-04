"use client";

import { secondaryButton } from "@/features/global/ui-classes";
import { useState } from "react";
import EntityPage from "@/features/global/entities/EntityPage";
import { useEntities } from "@/features/global/entities/use-entities";
import { api } from "@/lib/client/api";
import { expensesConfig } from "./config";
import ExpenseCategoriesModal from "./ExpenseCategoriesModal";

async function loadReferences() {
  const [category_id, sale_id, product_id] = await Promise.all([
    api("expense-categories"),
    api("sales"),
    api("products"),
  ]);
  return { category_id, sale_id, product_id };
}

export default function ExpensesPage() {
  const store = useEntities(expensesConfig, loadReferences);
  const [showCategories, setShowCategories] = useState(false);

  return (
    <>
      <EntityPage
        store={store}
        toolbar={
          <button
            className={secondaryButton}
            onClick={() => setShowCategories(true)}
          >
            Kategori biaya
          </button>
        }
      />
      {showCategories && (
        <ExpenseCategoriesModal
          onClose={() => {
            setShowCategories(false);
            void store.reload();
          }}
        />
      )}
    </>
  );
}
