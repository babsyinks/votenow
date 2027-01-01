import styles from "./PositionTurnouts.module.css";
import ShareBar from "./ShareBar";
import StatisticsSection from "./StatisticsSection";
import { describePeople } from "../../helpers/describeCount";
import { describeDeviation, formatFigure } from "../../helpers/describeSpread";
import { formatShare } from "../../helpers/formatShare";
import type { Participation } from "../../helpers/getParticipation";

interface PositionTurnoutsProps {
  participation: Participation;
}

/** How many people voted for each position, and how many left it out. */
export default function PositionTurnouts({
  participation: { positions, votersPerPosition },
}: PositionTurnoutsProps) {
  return (
    <StatisticsSection
      title="Votes By Position"
      description={
        `On average, ${formatFigure(votersPerPosition.mean)} people voted for each position, ` +
        `${describeDeviation(votersPerPosition)}.`
      }
    >
      <ul className={styles.positions}>
        {positions.map(({ position, voters, skipped, share }) => (
          <li key={position} className={styles.position}>
            <span className={styles.name}>{position}</span>
            <span className={styles.figures}>
              <strong>{describePeople(voters)} voted</strong>{" "}
              <span className={styles.muted}>
                {formatShare(share)} of voters
                {skipped > 0 && ` · ${skipped.toLocaleString()} left it out`}
              </span>
            </span>
            <ShareBar share={share} />
          </li>
        ))}
      </ul>
    </StatisticsSection>
  );
}
