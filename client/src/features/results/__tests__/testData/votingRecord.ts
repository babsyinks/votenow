import type { VotingRecord } from "features/results/types/votingRecord.type";

/** Returns a time in December 2026, in the time zone that the tests run in. */
export const at = (day: number, hours: number, minutes = 0) =>
  new Date(2026, 11, day, hours, minutes).toISOString();

/** Voting that was open for two days, with a peak on the second. */
export const votingRecord: VotingRecord = {
  permittedCount: 8,
  opensAt: at(28, 8),
  closesAt: at(29, 18),
  firstVoteAt: at(28, 9, 5),
  halfVotedAt: at(29, 14, 10),
  lastVoteAt: at(29, 16, 1),
  periods: [
    { startsAt: at(28, 9), voters: 1, votes: 2 },
    { startsAt: at(29, 14), voters: 1, votes: 1 },
    { startsAt: at(29, 14, 45), voters: 2, votes: 2 },
    { startsAt: at(29, 16), voters: 0, votes: 1 },
  ],
};
