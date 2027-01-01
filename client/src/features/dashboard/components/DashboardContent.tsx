import PageFooter from "layout/PageFooter";
import { BookOpen, ContactRound } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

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
  const hasElections = sections.some(({ rows }) => rows.length > 0);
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
        <div className={styles.intro}>
          <div>
            <h2 className={styles.title}>Your elections</h2>
            <p className={styles.hint}>
              {hasElections
                ? "Choose View on a card to see its elections."
                : "Elections you can take part in will appear here."}
            </p>
          </div>
          {hasElections && (
            <div className={styles.contestants}>
              <NavLink to="/contestants" className={styles.link}>
                <ContactRound size={20} aria-hidden="true" />
                View Contestants Profiles
              </NavLink>
              <NavLink to="/manifestos" className={styles.link}>
                <BookOpen size={20} aria-hidden="true" />
                View Contestants Manifestos
              </NavLink>
            </div>
          )}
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
      <PageFooter />
    </div>
  );
}
