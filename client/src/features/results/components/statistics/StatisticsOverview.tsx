import { CalendarClock, ListChecks, Scale, Vote } from "lucide-react";

import styles from "./StatisticsOverview.module.css";
import StatTile from "./StatTile";
import TurnoutDial from "./TurnoutDial";
import { describeClosestRace } from "../../helpers/describeMargin";
import { describePeak } from "../../helpers/describePeak";
import { describeDeviation, formatFigure } from "../../helpers/describeSpread";
import { formatShare } from "../../helpers/formatShare";
import { getClosestRace } from "../../helpers/getMargin";
import type { Participation } from "../../helpers/getParticipation";
import { getListUnit, getPeak, getSlots } from "../../helpers/timeSlots";
import type { PositionResult } from "../../types/positionResult.type";
import type { VotingRecord } from "../../types/votingRecord.type";

interface StatisticsOverviewProps {
  voting: VotingRecord;
  participation: Participation;
  results: PositionResult[];
}

/** The turnout and the other headline figures of an election. */
export default function StatisticsOverview({
  voting,
  participation,
  results,
}: StatisticsOverviewProps) {
  const { voterCount, completeCount, votesPerVoter } = participation;
  const peak = getPeak(getSlots(voting, getListUnit(voting)));
  const closestRace = getClosestRace(results);

  return (
    <div className={styles.overview}>
      <TurnoutDial
        voterCount={voterCount}
        permittedCount={voting.permittedCount}
      />
      {voterCount > 0 && (
        <dl className={styles.tiles}>
          {peak && (
            <StatTile
              icon={CalendarClock}
              label="Peak voting period"
              {...describePeak(peak)}
            />
          )}
          <StatTile
            icon={ListChecks}
            label="Complete ballots"
            value={formatShare(completeCount / voterCount)}
          >
            {`${completeCount.toLocaleString()} of ${voterCount.toLocaleString()} voters `}
            voted for every position
          </StatTile>
          <StatTile
            icon={Vote}
            label="Average votes per voter"
            value={`${formatFigure(votesPerVoter.mean)} of ${results.length}`}
          >
            {describeDeviation(votesPerVoter)}
          </StatTile>
          {closestRace && (
            <StatTile
              icon={Scale}
              label="Closest race"
              {...describeClosestRace(closestRace)}
            />
          )}
        </dl>
      )}
    </div>
  );
}
