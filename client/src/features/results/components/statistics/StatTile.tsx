import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import styles from "./StatTile.module.css";

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  /** What the figure is based on. */
  children: ReactNode;
}

/** One of the headline figures. Put it in a <dl>. */
export default function StatTile({
  icon: Icon,
  label,
  value,
  children,
}: StatTileProps) {
  return (
    <div className={styles.tile}>
      <dt className={styles.label}>
        <Icon size={20} aria-hidden="true" />
        {label}
      </dt>
      <dd className={styles.value}>{value}</dd>
      <dd className={styles.caption}>{children}</dd>
    </div>
  );
}
