import type { ElectionCategory } from "features/election/types/electionCategoryType";
import { useState } from "react";

import ChartPanel from "./ChartPanel";
import CountBars from "./CountBars";
import ResultCharts from "./ResultCharts";
import styles from "./StatisticsCharts.module.css";
import VotingHistogram from "./VotingHistogram";
import { capitalize } from "../../helpers/capitalize";
import { describePeople } from "../../helpers/describeCount";
import { formatShare } from "../../helpers/formatShare";
import { getParticipation } from "../../helpers/getParticipation";
import { getPositionResult } from "../../helpers/getPositionResult";
import type { VotingRecord } from "../../types/votingRecord.type";
import ChoiceTabs from "../ChoiceTabs";

interface StatisticsChartsProps {
  result: ElectionCategory[];
  voting: VotingRecord;
}

/** Charts of an election: the results, the votes for each position, and when votes came in. */
export default function StatisticsCharts({
  result,
  voting,
}: StatisticsChartsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { positions } = getParticipation(result);

  const charts = [
    {
      name: "Results",
      chart: <ResultCharts results={result.map(getPositionResult)} />,
    },
    {
      name: "Votes By Position",
      chart: (
        <ChartPanel
          title="Votes By Position"
          description="Bar chart of how many people voted for each position."
        >
          <CountBars
            rows={positions.map(({ position, voters, share }) => ({
              name: capitalize(position),
              votes: voters,
              note: {
                figure: `${describePeople(voters)} voted`,
                about: `${capitalize(position)}, ${formatShare(share)} of voters`,
              },
            }))}
          />
        </ChartPanel>
      ),
    },
    { name: "Voting Times", chart: <VotingHistogram voting={voting} /> },
  ];

  return (
    <div className={styles.charts}>
      <ChoiceTabs
        label="What to show"
        choices={charts.map(({ name }) => name)}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
      />
      {charts[currentIndex].chart}
    </div>
  );
}
