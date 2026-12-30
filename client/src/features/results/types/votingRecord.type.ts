/** How much voting there was in 15 minutes. */
export interface VotingPeriod {
  startsAt: string;
  /** People whose first vote came in during this period, so that everyone is counted once. */
  voters: number;
  votes: number;
}

/** How many people could vote in an election, and when votes came in. */
export interface VotingRecord {
  /** It is null when there was no voter list, so everyone with an account could vote. */
  permittedCount: number | null;
  opensAt: string | null;
  closesAt: string | null;
  firstVoteAt: string | null;
  /** When half of the voters had started voting. */
  halfVotedAt: string | null;
  lastVoteAt: string | null;
  /** In order. Periods without votes are left out. */
  periods: VotingPeriod[];
}
