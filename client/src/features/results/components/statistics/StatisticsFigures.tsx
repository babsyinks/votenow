import type { ElectionCategory } from "features/election/types/electionCategoryType";

import PositionBreakdown from "./PositionBreakdown";
import PositionTurnouts from "./PositionTurnouts";
import styles from "./StatisticsFigures.module.css";
import StatisticsOverview from "./StatisticsOverview";
import StatisticsSection from "./StatisticsSection";
import VotingTimes from "./VotingTimes";
import { getParticipation } from "../../helpers/getParticipation";
import { getPositionResult } from "../../helpers/getPositionResult";
import type { VotingRecord } from "../../types/votingRecord.type";

interface StatisticsFiguresProps {
  result: ElectionCategory[];
  voting: VotingRecord;
}

/** Everything about an election in figures: turnout, when people voted, and every position. */
export default function StatisticsFigures({
  result,
  voting,
}: StatisticsFiguresProps) {
  const participation = getParticipation(result);
  const results = result.map(getPositionResult);

  return (
    <>
      <StatisticsOverview
        voting={voting}
        participation={participation}
        results={results}
      />
      {participation.voterCount > 0 && (
        <>
          <VotingTimes voting={voting} />
          <PositionTurnouts participation={participation} />
        </>
      )}
      <StatisticsSection
        title="Results In Detail"
        description="Every contestant's votes, and how close each position was."
      >
        <div className={styles.positions}>
          {results.map((positionResult) => (
            <PositionBreakdown
              key={positionResult.position}
              result={positionResult}
            />
          ))}
        </div>
      </StatisticsSection>
    </>
  );
}
