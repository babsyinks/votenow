import ResultsHeader from "features/results/components/ResultsHeader";
import { useEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";

import PageFooter from "./PageFooter";
import styles from "./VoterLayout.module.css";

/**
 * Puts the logo and the links to the dashboards above the results and the contestants' profiles and
 * manifestos, whatever they show.
 */
export default function VoterLayout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  // Links are followed from far down the page. Going back returns to where they were.
  useEffect(() => {
    if (navigationType === "PUSH") window.scrollTo(0, 0);
  }, [navigationType, pathname]);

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
