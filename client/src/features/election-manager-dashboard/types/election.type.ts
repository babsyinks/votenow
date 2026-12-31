export type ElectionStatus =
  "live" | "upcoming" | "not-scheduled" | "concluded";

export interface BallotContestant {
  contestant_id: string;
  firstname: string;
  surname: string;
  /** Rich text as HTML, like the profile. Both are empty when there is none. */
  manifesto: string;
  profile: string;
  picture: string;
}

/** What can be written about a contestant. */
export type ContestantTexts = Pick<BallotContestant, "manifesto" | "profile">;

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
  /** Whether a countdown runs before a vote is sent, during which the voter can cancel it. */
  allowVoteCancelling: boolean;
  /** How long that countdown is. It is kept while cancelling is off. */
  voteCountdownSeconds: number;
}

/** How voters prove who they are: with an account's email, or a Voter ID and Key. */
export type SignInMethod = "email" | "voter_key";

export interface Election extends ElectionSettings {
  id: string;
  name: string;
  status: ElectionStatus;
  /** The election's own page. Add /vote or /results to it. */
  url?: string;
  signInMethod: SignInMethod;
  startDate?: string;
  endDate?: string;
  /** Positions with contestants, in the order voters see them. */
  ballot: BallotPosition[];
  /** Every position in that order, including those without contestants. */
  positions: string[];
  votedCount: number;
  /** How many people are on the voter list. Missing when everyone with an account can vote. */
  voterCount?: number;
}
