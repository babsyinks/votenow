export interface ContestantResult {
  id: string;
  name: string;
  initials: string;
  /** The URL of their picture. It is empty when they have none. */
  picture: string;
  votes: number;
  /** Their part of the position's votes, from 0 to 1. */
  share: number;
  /**
   * 1 for the most votes. Contestants with as many votes share a place, and nobody has one if there
   * are no votes.
   */
  place: number | null;
  /** Tells them apart on the dial, and is the same on their slider. */
  color: string;
}

export interface PositionResult {
  position: string;
  totalVotes: number;
  /** From the most votes to the fewest. */
  contestants: ContestantResult[];
  /** The winner, everyone who tied for the first place, or nobody if there are no votes. */
  leaders: ContestantResult[];
}
