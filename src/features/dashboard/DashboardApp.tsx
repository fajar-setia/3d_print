"use client";
import { configs } from "./configs";
import EntityListSection from "./sections/EntityListSection";
import SalesSection from "./sections/SalesSection";
import SettingsSection from "./sections/SettingsSection";
import SummarySection from "./sections/SummarySection";
import EntityModal from "./modals/EntityModal";
import ExpenseCategoriesModal from "./modals/ExpenseCategoriesModal";
import SaleModal from "./modals/SaleModal";
import LoginScreen from "./LoginScreen";
import PageHeading from "./PageHeading";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useDashboard } from "./use-dashboard";

import type { Section } from "./types";

export default function DashboardApp({ initialSection = "dashboard" }: { initialSection?: Section }) {
  const store = useDashboard(initialSection);
  const {
    checking,
    user,
    section,
    error,
    notice,
    editing,
    expenseCatMode,
    setExpenseCatMode,
    load,
  } = store;
  if (checking) return <div className="center-state">Memuat aplikasi…</div>;
  if (!user) return <LoginScreen store={store} />;
  return (
    <div className="app-shell">
      <Sidebar store={store} />
      <div className="main-wrap">
        <Topbar store={store} />
        <main className="content">
          <PageHeading store={store} />
          {error && (
            <div role="alert" className="alert error">
              {error}
            </div>
          )}
          {notice && (
            <div role="alert" className="alert success">
              {notice}
            </div>
          )}
          {(section === "dashboard" || section === "reports") && (
            <SummarySection store={store} />
          )}
          {configs[section] && <EntityListSection store={store} />}
          {section === "sales" && <SalesSection store={store} />}
          {section === "settings" && <SettingsSection store={store} />}
        </main>
      </div>
      {editing && configs[section] && <EntityModal store={store} />}
      {editing && section === "sales" && <SaleModal store={store} />}
      {expenseCatMode && (
        <ExpenseCategoriesModal
          onClose={() => {
            setExpenseCatMode(false);
            void load("expenses");
          }}
        />
      )}
    </div>
  );
}
