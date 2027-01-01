import type { BallotContestant } from "./election.type";

/** One position's votes. The lists hold the ids of the people who voted. */
export interface PositionResult {
  position: string;
  positionVotes: string[];
  contestants: (BallotContestant & { votes: string[] })[];
}
