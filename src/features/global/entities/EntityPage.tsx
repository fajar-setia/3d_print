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
        description={
          config.description ?? `Kelola data ${config.title.toLowerCase()} Anda.`
        }
      >
        <button
          type="button"
          onClick={() => startEdit()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-sidebar px-5 py-2.5 text-xs font-bold text-on-dark shadow-xs transition hover:bg-sidebar-hover mobile:whitespace-normal compact:justify-self-start"
        >
          <Plus size={16} />
          <span>Tambah {config.itemLabel ?? config.title}</span>
        </button>
      </PageHeading>
      <PageFeedback error={error} notice={notice} />
      <EntityListSection
        store={store}
        rows={rows}
        toolbar={toolbar}
        rowActions={rowActions}
      />
      {editing && <EntityModal store={store} />}
    </>
  );
}