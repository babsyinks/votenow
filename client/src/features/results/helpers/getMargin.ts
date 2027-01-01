import type { PositionResult } from "../types/positionResult.type";

/** How far the first contestant was ahead of the second. */
export interface Margin {
  votes: number;
  /** The difference between their shares of the votes, from 0 to 1. */
  share: number;
}

/** Returns a position's winning margin, or null if there was no contest or there were no votes. */
export const getMargin = ({
  contestants,
  totalVotes,
}: PositionResult): Margin | null => {
  if (contestants.length < 2 || totalVotes === 0) return null;
  const [first, second] = contestants;
  return {
    votes: first.votes - second.votes,
    share: first.share - second.share,
  };
};

export interface ClosestRace {
  /** More than one if they were just as close. */
  positions: string[];
  margin: Margin;
}

/** Finds the positions with the smallest margin. */
export const getClosestRace = (
  results: PositionResult[],
): ClosestRace | null => {
  const races = results.flatMap((result) => {
    const margin = getMargin(result);
    return margin ? [{ position: result.position, margin }] : [];
  });
  if (races.length === 0) return null;
  // In whole points, as people see them. Nothing is as close as a tie.
  const getPoints = ({ votes, share }: Margin) =>
    votes === 0 ? -1 : Math.round(share * 100);
  const smallest = Math.min(...races.map(({ margin }) => getPoints(margin)));
  const closest = races.filter(({ margin }) => getPoints(margin) === smallest);
  return {
    positions: closest.map(({ position }) => position),
    margin: closest[0].margin,
  };
};
