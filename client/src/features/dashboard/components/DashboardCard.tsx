import { ChevronDown, ChevronRight } from "lucide-react";

import styles from "./DashboardCard.module.css";
import type { DashboardSection } from "../types/dashboardTypes";

interface DashboardCardProps {
  section: DashboardSection;
  isSelected: boolean;
  onToggle: () => void;
}

export default function DashboardCard({
  section: { title, icon: Icon, caption, isLive, rows },
  isSelected,
  onToggle,
}: DashboardCardProps) {
  const Chevron = isSelected ? ChevronDown : ChevronRight;

  return (
    <section
      className={`${styles.card} ${isSelected ? styles.selected : ""}`}
      aria-label={title}
    >
      <div className={styles.top}>
        <div className={styles.icon}>
          <Icon size={24} aria-hidden="true" />
        </div>
        {isLive && <span className={styles.live}>Live</span>}
      </div>

      <div>
        <h3 className={styles.title}>{title}</h3>
        <div className={styles.count}>{rows.length}</div>
        <p className={styles.caption}>{caption}</p>
      </div>

      {rows.length > 0 && (
        <button
          type="button"
          className={styles.view}
          aria-expanded={isSelected}
          aria-label={`View ${title.toLowerCase()}`}
          onClick={onToggle}
        >
          View
          <Chevron size={18} strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
