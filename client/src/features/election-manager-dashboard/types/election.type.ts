export type ElectionStatus =
  "live" | "upcoming" | "not-scheduled" | "concluded";

export interface BallotContestant {
  contestant_id: string;
  firstname: string;
  surname: string;
  manifesto: string;
  picture: string;
}

/** A contestant together with what they stand for. */
export type StandingContestant = BallotContestant & { position: string };

/** One position on the ballot and the people standing for it. */
export interface BallotPosition {
  position: string;
  contestants: BallotContestant[];
}

/** What managers and admins can control about an election. */
export interface ElectionSettings {
  /** Whether voters see vote counts, for positions and contestants, while voting is open. */
  showLiveResults: boolean;
}

export interface Election extends ElectionSettings {
  id: string;
  name: string;
  status: ElectionStatus;
  /** The election's own page. Add /vote or /results to it. */
  url?: string;
  startDate?: string;
  endDate?: string;
  /** Positions with contestants, in the order voters see them. */
  ballot: BallotPosition[];
  /** Every position in that order, including those without contestants. */
  positions: string[];
  votedCount: number;
  /** How many people are on the voter list. Missing when everyone can vote. */
  voterCount?: number;
}
