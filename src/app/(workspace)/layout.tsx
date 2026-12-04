import type { ReactNode } from "react";
import WorkspaceLayout from "@/features/navigation/WorkspaceLayout";

export default function Layout({ children }: { children: ReactNode }) {
  return <WorkspaceLayout>{children}</WorkspaceLayout>;
}
