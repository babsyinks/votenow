import type { ElectionDetails } from "./electionHelpers";

/** Leaves only the viewer's own id among the people who voted. */
export const keepOwnVote = (votes: string[], viewerId: string): string[] =>
  votes.filter((voterId) => voterId === viewerId);

/**
 * Hides how many people voted for each position and contestant. Viewers can still tell what they
 * voted for themselves.
 */
export const hideOthersVotes = (
  ballot: ElectionDetails[],
  viewerId: string,
): ElectionDetails[] =>
  ballot.map(({ position, positionVotes, contestants }) => ({
    position,
    positionVotes: keepOwnVote(positionVotes, viewerId),
    contestants: contestants.map((contestant) => ({
      ...contestant,
      votes: keepOwnVote(contestant.votes, viewerId),
    })),
  }));
