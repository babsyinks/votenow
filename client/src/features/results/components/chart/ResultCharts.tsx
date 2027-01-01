import { useState } from "react";

import type { ChartRow } from "./ChartNote";
import ChartPanel from "./ChartPanel";
import { PIE_COLORS } from "./chartStyle";
import CountBars from "./CountBars";
import SharePie from "./SharePie";
import styles from "./StatisticsCharts.module.css";
import { capitalize } from "../../helpers/capitalize";
import { describeCount } from "../../helpers/describeCount";
import { formatShare } from "../../helpers/formatShare";
import type { PositionResult } from "../../types/positionResult.type";
import ChoiceTabs from "../ChoiceTabs";

const CHART_TYPES = ["Bar Chart", "Pie Chart"];

/**
 * Charts of one position's results at a time. A pie is only offered when it is easy to read: when
 * there are votes, and few enough contestants share them.
 */
export default function ResultCharts({
  results,
}: {
  results: PositionResult[];
}) {
  const [positionIndex, setPositionIndex] = useState(0);
  const [typeIndex, setTypeIndex] = useState(0);
  const { position, contestants, totalVotes } = results[positionIndex];

  const rows = contestants.map(({ name, votes, share }): ChartRow => ({
    name: capitalize(name),
    votes,
    note: {
      figure: `${describeCount(votes, "vote")} (${formatShare(share)})`,
      about: capitalize(name),
    },
  }));
  const slices = rows.filter(({ votes }) => votes > 0);
  const suitsPie = slices.length > 0 && slices.length <= PIE_COLORS.length;
  const isPie = suitsPie && typeIndex === 1;

  return (
    <>
      <div className={styles.controls}>
        <ChoiceTabs
          label="Positions"
          choices={results.map((result) => result.position)}
          currentIndex={positionIndex}
          setCurrentIndex={setPositionIndex}
        />
        {suitsPie && (
          <ChoiceTabs
            label="Type of chart"
            choices={CHART_TYPES}
            currentIndex={typeIndex}
            setCurrentIndex={setTypeIndex}
          />
        )}
      </div>
      <ChartPanel
        title={capitalize(position)}
        description={
          `${isPie ? "Pie" : "Bar"} chart of each contestant's votes. ` +
          `${describeCount(totalVotes, "vote")} cast.`
        }
      >
        {isPie ? <SharePie rows={slices} /> : <CountBars rows={rows} />}
      </ChartPanel>
    </>
  );
}
