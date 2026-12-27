import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import styles from "./DashboardCallout.module.css";

interface DashboardCalloutProps {
  icon: LucideIcon;
  label: string;
  message: string;
  /** The buttons or links shown beside the message. */
  children: ReactNode;
}

export default function DashboardCallout({
  icon: Icon,
  label,
  message,
  children,
}: DashboardCalloutProps) {
  return (
    <section className={styles.callout} aria-label={label}>
      <div className={styles.content}>
        <div className={styles.icon}>
          <Icon size={28} aria-hidden="true" />
        </div>
        <div>
          <h2 className={styles.label}>{label}</h2>
          <p className={styles.message}>{message}</p>
        </div>
      </div>
      <div className={styles.actions}>{children}</div>
    </section>
  );
}
