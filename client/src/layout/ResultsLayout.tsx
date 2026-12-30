import ResultsHeader from "features/results/components/ResultsHeader";
import { Outlet } from "react-router-dom";

import PageFooter from "./PageFooter";
import styles from "./ResultsLayout.module.css";

/** Puts the logo and the links to the dashboards above the results, whatever they show. */
export default function ResultsLayout() {
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <ResultsHeader />
        <main>
          <Outlet />
        </main>
      </div>
      <PageFooter />
    </div>
  );
}
