import { ChevronRight, X } from "lucide-react";
import { NavLink } from "react-router-dom";

import styles from "./DashboardElectionList.module.css";
import type { DashboardSection } from "../types/dashboardTypes";

interface DashboardElectionListProps {
  section: DashboardSection;
  onClose: () => void;
}

export default function DashboardElectionList({
  section: { title, hint, rows },
  onClose,
}: DashboardElectionListProps) {
  return (
    <section className={styles.panel} aria-label={`${title} list`}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.hint}>{hint}</p>
        </div>
        <button
          type="button"
          className={styles.close}
          aria-label="Close list"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <ul className={styles.rows}>
        {rows.map(({ id, name, details, tag, to }) => (
          <li key={id}>
            <NavLink to={to} className={styles.row}>
              <span className={styles.election}>
                <span className={styles.name}>{name}</span>
                <span className={styles.details}>{details}</span>
              </span>
              <span className={styles.tag}>{tag}</span>
              <ChevronRight
                size={20}
                className={styles.chevron}
                aria-hidden="true"
              />
            </NavLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
