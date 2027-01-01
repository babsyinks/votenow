import type { ReactNode } from "react";

import styles from "./ChartPanel.module.css";

interface ChartPanelProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** The soft panel around a chart, with what the chart is about. */
export default function ChartPanel({
  title,
  description,
  children,
}: ChartPanelProps) {
  return (
    <figure className={styles.panel}>
      <figcaption>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </figcaption>
      {children}
    </figure>
  );
}
