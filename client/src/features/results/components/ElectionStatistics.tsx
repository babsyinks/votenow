import type { ElectionCategory } from "features/election/types/electionCategoryType";
import { ChartColumn, ListOrdered } from "lucide-react";
import { lazy, Suspense } from "react";
import { Link, useSearchParams } from "react-router-dom";

import styles from "./ElectionStatistics.module.css";
import ResultsIntro from "./ResultsIntro";
import StatisticsFigures from "./statistics/StatisticsFigures";
import { describeOpenTime } from "../helpers/describeTime";
import type { VotingRecord } from "../types/votingRecord.type";

// The charts need a large package, which only those who open them have to load
const StatisticsCharts = lazy(() => import("./chart/StatisticsCharts"));

interface ElectionStatisticsProps {
  electionName: string;
  result: ElectionCategory[];
  voting: VotingRecord;
}

/**
 * Shows how an election went, in figures or as charts. The charts have their own address, so the
 * browser's back button leads back to the figures.
 */
export default function ElectionStatistics({
  electionName,
  result,
  voting,
}: ElectionStatisticsProps) {
  const [searchParams] = useSearchParams();
  const showsCharts = searchParams.get("view") === "chart";
  const { opensAt, closesAt } = voting;

  return (
    <div className={styles.statistics}>
      <ResultsIntro
        title="Election Statistics"
        details={
          <>
            {electionName}
            {opensAt && closesAt && (
              <span className={styles.openTime}>
                Voting was open {describeOpenTime(opensAt, closesAt)}
              </span>
            )}
          </>
        }
      >
        {showsCharts ? (
          <Link to="." className={styles.button}>
            <ListOrdered size={20} aria-hidden="true" />
            View Figures
          </Link>
        ) : (
          <Link to="?view=chart" className={styles.button}>
            <ChartColumn size={20} aria-hidden="true" />
            View Chart
          </Link>
        )}
      </ResultsIntro>
      {showsCharts ? (
        <Suspense fallback={<p role="status">Loading chart...</p>}>
          <StatisticsCharts result={result} voting={voting} />
        </Suspense>
      ) : (
        <StatisticsFigures result={result} voting={voting} />
      )}
    </div>
  );
}
