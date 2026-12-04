"use client";

import Link from "next/link";
import { fieldInput, secondaryButton } from "@/features/global/ui-classes";
import { useState } from "react";
import EntityPage from "@/features/global/entities/EntityPage";
import { useEntities } from "@/features/global/entities/use-entities";
import { api } from "@/lib/client/api";
import { productsConfig } from "./config";

async function loadReferences() {
  return { category_id: await api("categories") };
}

export default function ProductsPage() {
  const store = useEntities(productsConfig, loadReferences);
  const [productCategoryFilter, setProductCategoryFilter] = useState("");
  const [productStatusFilter, setProductStatusFilter] = useState("all");
  const categories = store.references.category_id ?? [];
  const rows = store.filtered.filter(
    (row) =>
      (!productCategoryFilter || String(row.category_id) === productCategoryFilter) &&
      (productStatusFilter === "all" || String(Number(row.active)) === productStatusFilter),
  );

  return (
    <EntityPage
      store={store}
      rows={rows}
      toolbar={
        <>
          <select
            className={`${fieldInput} w-auto! compact:w-full!`}
            aria-label="Filter kategori produk"
            value={productCategoryFilter}
            onChange={(e) => setProductCategoryFilter(e.target.value)}
          >
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={String(c.id)} value={String(c.id)}>
                {String(c.name)}
              </option>
            ))}
          </select>
          <select
            className={`${fieldInput} w-auto! compact:w-full!`}
            aria-label="Filter status produk"
            value={productStatusFilter}
            onChange={(e) => setProductStatusFilter(e.target.value)}
          >
            <option value="all">Semua status</option>
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </select>
          <Link className={secondaryButton} href="/categories">
            Kelola kategori
          </Link>
        </>
      }
    />
  );
}
