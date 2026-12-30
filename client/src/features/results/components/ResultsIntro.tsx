import type { ReactNode } from "react";

import styles from "./ResultsIntro.module.css";

interface ResultsIntroProps {
  title: string;
  /** What the title is about, such as the election's name. */
  details: ReactNode;
  /** Shown beside the title, or below it where there is no room. */
  children: ReactNode;
}

/** The title of the results or the statistics, with the buttons that change what they show. */
export default function ResultsIntro({
  title,
  details,
  children,
}: ResultsIntroProps) {
  return (
    <div className={styles.intro}>
      <div>
        <h1 className={styles.heading}>{title}</h1>
        <p className={styles.details}>{details}</p>
      </div>
      {children}
    </div>
  );
}
