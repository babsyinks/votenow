import type { ReactNode } from "react";
import "features/election-manager-dashboard/election-manager-dashboard.css";
import "./ElectionManagerDashboardLayout.module.css";

interface ElectionManagerDashboardLayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
}

export const ElectionManagerDashboardLayout = ({
  sidebar,
  children,
}: ElectionManagerDashboardLayoutProps) => (
  <div className="dash flex min-h-screen w-full flex-col bg-[#f4f8ff] text-foreground lg:flex-row">
    {sidebar}
    <main className="min-w-0 flex-1 px-6 py-8 lg:px-10">
      <div className="mx-auto max-w-6xl">{children}</div>
    </main>
  </div>
);
