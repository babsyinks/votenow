import type { ElectionCategory } from "features/election/types/electionCategoryType";

import styles from "./ElectionStatistics.module.css";

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

/** Shows how many people voted in an election and how the votes were shared per position. */
export default function ElectionStatistics({
  result,
}: {
  result: ElectionCategory[];
}) {
  const voterCount = new Set(
    result.flatMap(({ positionVotes }) => positionVotes),
  ).size;

  return (
    <main className={styles.statistics}>
      <h1 className={styles.heading}>Election Statistics</h1>
      <p className={styles.summary}>
        {plural(voterCount, "voter")} took part across{" "}
        {plural(result.length, "position")}.
      </p>
      {result.map(({ position, positionVotes, contestants }) => (
        <section key={position} className={styles.position}>
          <h2 className={styles.title}>{position}</h2>
          <p className={styles.total}>
            {plural(positionVotes.length, "vote")} cast
          </p>
          <ul className={styles.contestants}>
            {[...contestants]
              .sort((a, b) => b.votes.length - a.votes.length)
              .map(({ contestant_id, firstname, surname, votes }) => {
                const share = positionVotes.length
                  ? Math.round((votes.length / positionVotes.length) * 100)
                  : 0;
                return (
                  <li key={contestant_id}>
                    <div className={styles.figures}>
                      <span>{`${firstname} ${surname}`}</span>
                      <span>{`${plural(votes.length, "vote")} (${share}%)`}</span>
                    </div>
                    <div className={styles.track} aria-hidden="true">
                      <div
                        className={styles.bar}
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </main>
  );
}
