import { useState } from "react";
import { Link } from "react-router-dom";

import DashboardBanner from "./DashboardBanner";
import DashboardCard from "./DashboardCard";
import styles from "./DashboardContent.module.css";
import DashboardElectionList from "./DashboardElectionList";
import DashboardManageElections from "./DashboardManageElections";
import DashboardPromotion from "./DashboardPromotion";
import getDashboardSections from "../helpers/getDashboardSections";
import type {
  DashboardResponse,
  DashboardSectionKey,
} from "../types/dashboardTypes";

export default function DashboardContent({
  user,
  canManageElections,
  elections,
}: DashboardResponse) {
  const [openKey, setOpenKey] = useState<DashboardSectionKey | null>("active");
  const sections = getDashboardSections(elections);
  const openSection = sections.find(
    ({ key, rows }) => key === openKey && rows.length > 0,
  );

  return (
    <div className={styles.page}>
      <DashboardBanner
        user={user}
        canManageElections={canManageElections}
        activeCount={elections.active.length}
      />
      <main className={styles.main}>
        <div>
          <h2 className={styles.title}>Your elections</h2>
          <p className={styles.hint}>
            {sections.some(({ rows }) => rows.length > 0)
              ? "Choose View on a card to see its elections."
              : "Elections you can take part in will appear here."}
          </p>
        </div>
        <div className={styles.cards}>
          {sections.map((section) => (
            <DashboardCard
              key={section.key}
              section={section}
              isSelected={section === openSection}
              onToggle={() =>
                setOpenKey(section === openSection ? null : section.key)
              }
            />
          ))}
        </div>
        {openSection && (
          <DashboardElectionList
            section={openSection}
            onClose={() => setOpenKey(null)}
          />
        )}
        {canManageElections ? (
          <DashboardManageElections />
        ) : (
          <DashboardPromotion />
        )}
      </main>
      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} Corestack Technologies</span>
        <span>
          Need assistance? <Link to="/help">Visit our Help Center</Link>
        </span>
      </footer>
    </div>
  );
}
