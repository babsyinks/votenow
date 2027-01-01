import type { ElectionCategory } from "features/election/types/electionCategoryType";

import { getSpread, type Spread } from "./getSpread";

export interface PositionTurnout {
  position: string;
  /** How many people voted for this position. */
  voters: number;
  /** How many people voted in the election, but not for this position. */
  skipped: number;
  /** The part of all voters who voted for this position, from 0 to 1. */
  share: number;
}

export interface Participation {
  voterCount: number;
  /** How many people voted for every position. */
  completeCount: number;
  votesPerVoter: Spread;
  positions: PositionTurnout[];
  votersPerPosition: Spread;
}

/** Finds how many people voted, and for how many of the positions. */
export const getParticipation = (result: ElectionCategory[]): Participation => {
  const voteCounts = new Map<string, number>();
  result
    .flatMap(({ positionVotes }) => positionVotes)
    .forEach((voter) =>
      voteCounts.set(voter, (voteCounts.get(voter) ?? 0) + 1),
    );
  const voterCount = voteCounts.size;
  const votesPerVoter = [...voteCounts.values()];

  return {
    voterCount,
    completeCount: votesPerVoter.filter((count) => count === result.length)
      .length,
    votesPerVoter: getSpread(votesPerVoter),
    positions: result.map(({ position, positionVotes }) => ({
      position,
      voters: positionVotes.length,
      skipped: voterCount - positionVotes.length,
      share: voterCount ? positionVotes.length / voterCount : 0,
    })),
    votersPerPosition: getSpread(
      result.map(({ positionVotes }) => positionVotes.length),
    ),
  };
};
