import { capitalize } from "./capitalize";
import { describeCount } from "./describeCount";
import type { ClosestRace, Margin } from "./getMargin";

/** Returns the difference in share, e.g. "33 percentage points". */
export const describePoints = ({ share }: Margin) =>
  describeCount(Math.round(share * 100), "percentage point");

/** Names the closest races and says how close they were, for a StatTile. */
export const describeClosestRace = ({ positions, margin }: ClosestRace) => {
  const [isOne, isTie] = [positions.length === 1, margin.votes === 0];
  const value =
    positions.length > 2
      ? `${positions.length} positions`
      : positions.map(capitalize).join(" and ");
  if (isTie)
    return { value, children: isOne ? "Ended in a tie" : "All ended in a tie" };
  if (isOne)
    return {
      value,
      children: `Won by ${describeCount(margin.votes, "vote")} (${describePoints(margin)})`,
    };
  return { value, children: `Each won by ${describePoints(margin)}` };
};
