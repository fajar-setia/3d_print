const button =
  "inline-flex min-h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 text-sm font-semibold no-underline disabled:cursor-not-allowed disabled:opacity-55 motion-safe:transition-[background-color,scale] motion-safe:duration-150 motion-safe:ease-ui motion-safe:active:enabled:scale-[0.97] mobile:min-h-11";

export const primaryButton = `${button} bg-primary text-on-accent hover:bg-primary-hover active:bg-primary-pressed`;
export const secondaryButton = `${button} bg-secondary text-secondary-ink hover:bg-icon-hover active:bg-surface-muted`;
export const iconButton =
  "inline-grid size-9 place-items-center rounded-md bg-transparent text-icon hover:bg-icon-hover active:bg-secondary motion-safe:transition-[background-color,scale] motion-safe:duration-150 motion-safe:ease-ui motion-safe:active:enabled:scale-95 mobile:size-11";

export const eyebrow =
  "mb-[9px] text-[0.7rem] font-extrabold tracking-[0.15em] text-eyebrow";
export const pageTitle = "mb-1 text-[1.75rem] leading-tight tracking-[-0.03em] compact:text-2xl";
export const panelTitle = "mb-3 text-base tracking-tight";

export const card = "rounded-xl border border-panel-border bg-surface";
export const panel = `${card} mb-4 p-4`;
export const chartPanel = `${card} min-w-0 p-4`;
export const emptySmall = "py-6 text-subtle";
export const listToolbar = "mb-3 flex flex-wrap items-center gap-2.5";
export const searchBox =
  "flex h-9 w-[248px] items-center gap-2 rounded-md mobile:h-11 border border-search-border bg-surface-muted px-[11px] text-search-icon compact:w-full";
export const searchInput = "h-full w-full bg-transparent text-[0.9rem] text-input";

export const dataTable = "w-full min-w-[650px] border-collapse text-left";
export const tableHeading =
  "border-b border-divider bg-surface-muted px-3 py-2 text-[0.72rem] font-semibold text-table-heading";
export const tableCell =
  "h-10 border-b border-divider px-3 py-1.5 text-sm tabular-nums text-table-ink in-[tr:last-child]:border-b-0";

export const fieldLabel = "grid gap-[7px] text-[0.8rem] font-bold text-label";
export const fieldInput =
  "min-h-9 w-full rounded-md mobile:min-h-11 border border-input-border bg-control px-2.5 py-1.5 text-[0.9rem] text-input focus:border-input-focus focus:ring-3 focus:ring-input-ring focus:outline-none";
export const fieldHelp = "text-[0.78rem] leading-normal font-normal text-muted";
export const formGrid = "grid grid-cols-2 gap-3 mobile:grid-cols-1";
export const formActions = "mt-5 flex gap-2 border-t border-form-divider pt-3";

export const modalBackdrop =
  "fixed inset-0 z-50 grid place-items-center bg-dialog-overlay p-[18px] motion-safe:animate-scrim-in";
export const modal =
  "max-h-[90vh] w-full overflow-auto rounded-xl border border-panel-border bg-surface p-5 shadow-dialog compact:p-[18px] motion-safe:animate-dialog-in";
export const modalHeader =
  "mb-4 flex items-start justify-between border-b border-form-divider pb-3";
export const modalTitle = "m-0 text-[1.45rem] tracking-[-0.02em]";

const alert = "mb-5 rounded-[9px] px-[15px] py-3 text-[0.86rem] motion-safe:animate-feedback-in";
export const errorAlert = `${alert} bg-error text-error-ink`;
export const successAlert = `${alert} bg-success text-success-ink`;

const badge = "inline-block rounded-full px-[9px] py-[5px] text-[0.73rem] font-bold";
export const activeBadge = `${badge} bg-active-status text-active-status-ink`;
export const inactiveBadge = `${badge} bg-divider text-inactive-status-ink`;
