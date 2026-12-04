import type { EntityConfig } from "@/features/global/entities/types";

export const categoriesConfig: EntityConfig = {
  title: "Kategori",
  endpoint: "categories",
  fields: [
    { key: "name", label: "Nama kategori", required: true },
    { key: "description", label: "Deskripsi", type: "textarea" },
    {
      key: "active",
      label: "Status",
      type: "select",
      valueType: "boolean",
      defaultValue: "1",
      options: [
        { value: "1", label: "Aktif" },
        { value: "0", label: "Nonaktif" },
      ],
    },
  ],
  columns: [
    ["name", "Nama kategori"],
    ["description", "Deskripsi"],
    ["active", "Status"],
  ],
};
