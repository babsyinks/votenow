import FigureList from "./FigureList";
import styles from "./PositionBreakdown.module.css";
import { describeCount } from "../../helpers/describeCount";
import { describePoints } from "../../helpers/describeMargin";
import { describeDeviation, roundFigure } from "../../helpers/describeSpread";
import { formatShare } from "../../helpers/formatShare";
import { getMargin, type Margin } from "../../helpers/getMargin";
import { getSpread } from "../../helpers/getSpread";
import type { PositionResult } from "../../types/positionResult.type";

const getFigures = (result: PositionResult, margin: Margin) => {
  const [first] = result.contestants;
  const spread = getSpread(result.contestants.map(({ votes }) => votes));
  return [
    {
      label: "Winning margin",
      value: margin.votes ? describeCount(margin.votes, "vote") : "A tie",
      note: margin.votes ? describePoints(margin) : undefined,
    },
    {
      label: "Majority",
      value: first.share > 0.5 ? "Yes" : "No",
      note: `${first.share > 0.5 ? "The winner" : "Nobody"} got more than half`,
    },
    {
      label: "Average per contestant",
      value: describeCount(roundFigure(spread.mean), "vote"),
      note: describeDeviation(spread),
    },
  ];
};

/** Every contestant's votes for one position, and how close it was. */
export default function PositionBreakdown({
  result,
}: {
  result: PositionResult;
}) {
  const { position, contestants, leaders, totalVotes } = result;
  const margin = getMargin(result);

  return (
    <div className={styles.card}>
      <table className={styles.table}>
        <caption className={styles.caption}>
          <span className={styles.position}>{position}</span>{" "}
          <span className={styles.total}>
            {describeCount(totalVotes, "vote")} cast
          </span>
        </caption>
        <thead>
          <tr>
            <th scope="col">Contestant</th>
            <th scope="col">Votes</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {contestants.map(({ id, name, votes, share }) => (
            <tr
              key={id}
              className={
                leaders.some((leader) => leader.id === id)
                  ? styles.leader
                  : undefined
              }
            >
              <th scope="row">{name}</th>
              <td>{votes.toLocaleString()}</td>
              <td>{formatShare(share)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {margin ? (
        <FigureList figures={getFigures(result, margin)} />
      ) : (
        <p className={styles.total}>
          {totalVotes === 0
            ? "Nobody voted for this position."
            : "Nobody else stood for this position."}
        </p>
      )}
    </div>
  );
}
