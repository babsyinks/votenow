import { getAllContestantsElectionDetails } from "./electionHelpers";
import { getElectionStatus } from "./electionStatus";
import type { ElectionStatus } from "./electionStatus";
import { listPositions } from "./positionOrder";
import type { Contestants, ContestantsAttributes } from "../models/contestants";
import type { Election, ElectionAttributes } from "../models/election";
import type { Timer } from "../models/timer";

/** One position on the ballot and the people standing for it. */
export interface BallotPosition {
  position: string;
  contestants: ContestantsAttributes[];
}

export interface ElectionOverview extends Omit<
  ElectionAttributes,
  "position_order"
> {
  status: ElectionStatus;
  startDate: Date | null;
  endDate: Date | null;
  /** Positions with contestants, in the order voters see them. */
  ballot: BallotPosition[];
  /** Every position in that order, including those without contestants. */
  positions: string[];
  /** How many people have voted, not who they are or how they voted. */
  votedCount: number;
  /** How many people are on the voter list. Missing when everyone with an account can vote. */
  voterCount?: number;
}

/** Summarizes an election that was loaded together with its Timer and Contestants. */
export const toElectionOverview = (
  election: Election,
  votedCount: number,
  voterCount?: number,
): ElectionOverview => {
  const {
    election_id,
    organization_id,
    name,
    mode,
    slug,
    short_link,
    show_live_results,
    allow_vote_cancelling,
    vote_countdown_seconds,
    sign_in_method,
    key_channels,
  } = election;
  const timer = election.get("Timer") as Timer | null;
  const contestants = (election.get("Contestants") as Contestants[]).map(
    (contestant) => contestant.toJSON(),
  );
  const ballot = getAllContestantsElectionDetails({
    contestants,
    votes: [],
    positionOrder: election.position_order,
  }).map(({ position, contestants: standing }) => ({
    position,
    contestants: standing.map(({ votes: _votes, ...contestant }) => contestant),
  }));

  return {
    election_id,
    organization_id,
    name,
    mode,
    slug,
    short_link,
    show_live_results,
    allow_vote_cancelling,
    vote_countdown_seconds,
    sign_in_method,
    key_channels,
    status: getElectionStatus(timer),
    startDate: timer?.startDate ?? null,
    endDate: timer?.endDate ?? null,
    ballot,
    positions: listPositions(ballot, election.position_order),
    votedCount,
    // People can vote before the list is saved, or be taken off it after voting.
    voterCount: voterCount && Math.max(voterCount, votedCount),
  };
};
