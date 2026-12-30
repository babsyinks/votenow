import styles from "./TurnoutDial.module.css";
import { describePeople } from "../../helpers/describeCount";
import { formatShare } from "../../helpers/formatShare";
import Dial from "../Dial";

interface TurnoutDialProps {
  voterCount: number;
  /** How many people could vote, if that is known. */
  permittedCount: number | null;
}

/** The part of the permitted voters who voted, or just how many did when there was no list. */
export default function TurnoutDial({
  voterCount,
  permittedCount,
}: TurnoutDialProps) {
  const share = permittedCount ? voterCount / permittedCount : 0;
  const absentCount = (permittedCount ?? 0) - voterCount;

  return (
    <section className={styles.turnout} aria-label="Voter turnout">
      <Dial parts={[{ votes: voterCount, share, color: "#1d4ed8" }]}>
        <div className={styles.center}>
          <span className={styles.figure}>
            {permittedCount ? formatShare(share) : voterCount.toLocaleString()}
          </span>
          <span className={styles.muted}>
            {permittedCount ? "turnout" : "voted"}
          </span>
        </div>
      </Dial>
      <div>
        <h2 className={styles.title}>
          Voter Turnout
          {permittedCount && (
            <span className="sr-only">: {formatShare(share)}</span>
          )}
        </h2>
        <p className={styles.muted}>
          {permittedCount
            ? `${voterCount.toLocaleString()} of ${describePeople(permittedCount)} ` +
              `on the voter list voted. ${absentCount.toLocaleString()} did not.`
            : `${describePeople(voterCount)} voted. There was no voter list, so the turnout ` +
              "rate is not known."}
        </p>
      </div>
    </section>
  );
}
