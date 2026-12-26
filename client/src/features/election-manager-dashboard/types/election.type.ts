export type ElectionStatus =
  | "live"
  | "upcoming"
  | "not-scheduled"
  | "concluded";

export interface BallotContestant {
  contestant_id: string;
  firstname: string;
  surname: string;
  manifesto: string;
  picture: string;
}

/** One position on the ballot and the people standing for it. */
export interface BallotPosition {
  position: string;
  contestants: BallotContestant[];
}

export interface Election {
  id: string;
  name: string;
  status: ElectionStatus;
  /** The election's own page. Add /vote or /results to it. */
  url?: string;
  startDate?: string;
  endDate?: string;
  /** Positions in the order voters see them. */
  ballot: BallotPosition[];
  votedCount: number;
  /** How many people can vote. Unknown until the server stores each election's voters. */
  voterCount?: number;
}
