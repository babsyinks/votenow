import { useId, type ReactNode } from "react";

import styles from "./StatisticsSection.module.css";

interface StatisticsSectionProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
}

/** One subject of the statistics, below its own heading. */
export default function StatisticsSection({
  title,
  description,
  children,
}: StatisticsSectionProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={styles.section}>
      <div>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <p className={styles.description}>{description}</p>
      </div>
      {children}
    </section>
  );
}
