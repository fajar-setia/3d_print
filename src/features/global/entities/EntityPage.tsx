import { primaryButton } from "@/features/global/ui-classes";
import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import PageFeedback from "../PageFeedback";
import PageHeading from "../PageHeading";
import type { Row } from "../types";
import EntityListSection from "./EntityListSection";
import EntityModal from "./EntityModal";
import type { EntityStore } from "./use-entities";

export default function EntityPage({
  store,
  rows = store.filtered,
  toolbar,
  rowActions,
}: {
  store: EntityStore;
  rows?: Row[];
  toolbar?: ReactNode;
  rowActions?: (row: Row) => ReactNode;
}) {
  const { config, startEdit, editing, error, notice } = store;

  return (
    <>
      <PageHeading
        title={config.title}
        description={config.description ?? `Kelola data ${config.title.toLowerCase()} Anda.`}
      >
        <button className={`${primaryButton} mobile:whitespace-normal compact:justify-self-start`} onClick={() => startEdit()}>
          <Plus size={18} />
          Tambah {config.itemLabel ?? config.title}
        </button>
      </PageHeading>
      <PageFeedback error={error} notice={notice} />
      <EntityListSection store={store} rows={rows} toolbar={toolbar} rowActions={rowActions} />
      {editing && <EntityModal store={store} />}
    </>
  );
}
