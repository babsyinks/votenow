import { Handshake, Trophy } from "lucide-react";
import { Fragment } from "react";

import ContestantPhoto from "./ContestantPhoto";
import Dial from "./Dial";
import styles from "./ResultsDial.module.css";
import { describeCount } from "../helpers/describeCount";
import { formatShare } from "../helpers/formatShare";
import { getSeparator } from "../helpers/getSeparator";
import type { PositionResult } from "../types/positionResult.type";

const getSummary = ({ leaders, totalVotes }: PositionResult) => {
  if (leaders.length === 0) return "Nobody voted for this position.";
  const [{ votes, share }] = leaders;
  if (leaders.length > 1) return `${describeCount(votes, "vote")} each`;
  return `${formatShare(share)} of ${describeCount(totalVotes, "vote")} cast`;
};

/** Shows who won a position, inside a ring that is divided by how the votes were. */
export default function ResultsDial({ result }: { result: PositionResult }) {
  const { leaders, contestants } = result;
  const isTie = leaders.length > 1;
  const Icon = isTie ? Handshake : Trophy;

  return (
    <section className={styles.winner} aria-label="Winner">
      <Dial parts={contestants}>
        <div className={styles.photos}>
          {leaders.map((leader) => (
            <ContestantPhoto key={leader.id} contestant={leader} />
          ))}
        </div>
      </Dial>

      <div className={styles.text}>
        {leaders.length > 0 && (
          <span className={styles.badge}>
            <Icon size={18} aria-hidden="true" />
            {isTie ? "Tie" : "Won the election"}
          </span>
        )}
        <h2 className={styles.names}>
          {leaders.length === 0 && "No votes"}
          {leaders.map(({ id, name }, index) => (
            <Fragment key={id}>
              {getSeparator(index, leaders.length)}
              <span className={styles.name}>{name}</span>
            </Fragment>
          ))}
        </h2>
        <p className={styles.summary}>{getSummary(result)}</p>
      </div>
    </section>
  );
}
