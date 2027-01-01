/** Whole hours can be made of these in every time zone, as some differ by 15 minutes. */
const PERIOD = 15 * 60 * 1000;

export interface VoteTime {
  voterId: string;
  castAt: Date;
}

/** How much voting there was in 15 minutes. It doesn't say who voted, or for whom. */
export interface VotingPeriod {
  startsAt: Date;
  /** People whose first vote came in during this period, so that everyone is counted once. */
  voters: number;
  /** All votes that came in during this period. */
  votes: number;
}

/** Returns when each voter's first vote came in, from the first voter to the last. */
export const getFirstVoteTimes = (voteTimes: VoteTime[]): Date[] => {
  const firstVotes = new Map<string, Date>();
  voteTimes.forEach(({ voterId, castAt }) => {
    const known = firstVotes.get(voterId);
    if (!known || castAt < known) firstVotes.set(voterId, castAt);
  });
  return [...firstVotes.values()].sort((a, b) => a.getTime() - b.getTime());
};

/** Counts voters and votes per 15 minutes, in order. Periods without votes are left out. */
export const getVotingPeriods = (voteTimes: VoteTime[]): VotingPeriod[] => {
  const periods = new Map<number, VotingPeriod>();
  const countedVoters = new Set<string>();

  [...voteTimes]
    .sort((a, b) => a.castAt.getTime() - b.castAt.getTime())
    .forEach(({ voterId, castAt }) => {
      const start = Math.floor(castAt.getTime() / PERIOD) * PERIOD;
      const period = periods.get(start) ?? {
        startsAt: new Date(start),
        voters: 0,
        votes: 0,
      };
      period.votes += 1;
      if (!countedVoters.has(voterId)) period.voters += 1;
      countedVoters.add(voterId);
      periods.set(start, period);
    });
  return [...periods.values()];
};
