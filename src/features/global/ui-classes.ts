const button =
  "inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-[17px] text-[0.86rem] font-bold no-underline disabled:cursor-not-allowed disabled:opacity-55 motion-safe:transition-[background-color,box-shadow,transform,translate] motion-safe:duration-[180ms] motion-safe:enabled:hover:-translate-y-0.5";

export const primaryButton = `${button} bg-primary text-surface hover:bg-primary-hover`;
export const secondaryButton = `${button} bg-secondary text-secondary-ink`;
export const iconButton =
  "inline-grid size-[35px] place-items-center rounded-lg bg-transparent text-icon hover:bg-icon-hover";

export const eyebrow =
  "mb-[9px] text-[0.7rem] font-extrabold tracking-[0.15em] text-eyebrow";
export const pageTitle = "mb-2 text-[2rem] tracking-[-0.04em] compact:text-[1.7rem]";
export const panelTitle = "mb-[18px] text-[1.2rem] tracking-[-0.02em]";

export const card = "rounded-2xl border border-panel-border bg-surface shadow-panel";
export const panel = `${card} mb-5 p-[23px]`;
export const chartPanel = `${card} min-w-0 p-[23px] motion-safe:animate-dashboard-enter`;
export const emptySmall = "py-[30px] text-subtle";
export const listToolbar = "mb-[18px] flex flex-wrap items-center gap-[13px]";
export const searchBox =
  "flex h-[42px] w-[280px] items-center gap-2 rounded-[9px] border border-search-border bg-surface-muted px-[11px] text-search-icon compact:w-full";
export const searchInput = "min-h-[42px] w-full bg-transparent text-[0.9rem] text-input";

export const dataTable = "w-full min-w-[650px] border-collapse text-left";
export const tableHeading =
  "border-b border-divider bg-surface-muted px-[13px] py-[15px] text-[0.72rem] font-bold tracking-[0.06em] text-table-heading uppercase";
export const tableCell =
  "border-b border-divider px-[13px] py-[15px] text-[0.85rem] text-table-ink in-[tr:last-child]:border-b-0";

export const fieldLabel = "grid gap-[7px] text-[0.8rem] font-bold text-label";
export const fieldInput =
  "min-h-[42px] w-full rounded-[9px] border border-input-border bg-surface px-[11px] py-2.5 text-[0.9rem] text-input focus:border-input-focus focus:ring-3 focus:ring-input-ring focus:outline-none";
export const fieldHelp = "text-[0.78rem] leading-normal font-normal text-muted";
export const formGrid = "grid grid-cols-2 gap-[17px] mobile:grid-cols-1";
export const formActions = "mt-[26px] flex gap-[9px] border-t border-form-divider pt-[18px]";

export const modalBackdrop =
  "fixed inset-0 z-50 grid place-items-center bg-dialog-overlay p-[18px]";
export const modal =
  "max-h-[90vh] w-full overflow-auto rounded-[17px] bg-surface p-[25px] shadow-dialog compact:p-[18px]";
export const modalHeader =
  "mb-5 flex items-start justify-between border-b border-form-divider pb-4";
export const modalTitle = "m-0 text-[1.45rem] tracking-[-0.02em]";

const alert = "mb-5 rounded-[9px] px-[15px] py-3 text-[0.86rem]";
export const errorAlert = `${alert} bg-error text-error-ink`;
export const successAlert = `${alert} bg-success text-success-ink`;

const badge = "inline-block rounded-full px-[9px] py-[5px] text-[0.73rem] font-bold";
export const activeBadge = `${badge} bg-active-status text-active-status-ink`;
export const inactiveBadge = `${badge} bg-divider text-inactive-status-ink`;
