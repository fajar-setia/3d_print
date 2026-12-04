import { pageTitle } from "@/features/global/ui-classes";
import type { ReactNode } from "react";

export default function PageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3 mobile:items-start compact:grid">
      <div>
        <h1 className={pageTitle}>{title}</h1>
        <p className="m-0 text-[0.9rem] text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}
