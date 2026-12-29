import { createHmac, randomBytes } from "crypto";

import type { ElectionDetails } from "./electionHelpers";

/** Who is looking at an election's votes, and what they may see. */
export interface VoteViewer {
  /** The id that their own votes are saved under. */
  voterId: string;
  /** Whether they may know how many people voted for each position and contestant. */
  votesShown: boolean;
  /** Whether to leave out whom they voted for, as someone else may have their Voter Key. */
  isOwnChoiceHidden: boolean;
}

const HIDDEN_VOTER = "hidden";
const ALIAS_SECRET = randomBytes(32);

/** Returns a stand-in for a voter's id. It is always the same, so voters can still be counted. */
const toAlias = (voterId: string): string =>
  createHmac("sha256", ALIAS_SECRET)
    .update(voterId)
    .digest("base64url")
    .slice(0, 16);

/** Hides who else voted for a position, or that anyone did. */
export const hidePositionVotes = (
  votes: string[],
  { voterId, votesShown }: VoteViewer,
): string[] =>
  votes
    .filter((id) => votesShown || id === voterId)
    .map((id) => (id === voterId ? id : toAlias(id)));

/**
 * Hides who else voted for a contestant, or that anyone did. The others all look the same, so
 * they can't be matched with those who voted for the position.
 */
export const hideContestantVotes = (
  votes: string[],
  { voterId, votesShown, isOwnChoiceHidden }: VoteViewer,
): string[] => {
  const isOwnVisible = (id: string) => id === voterId && !isOwnChoiceHidden;
  return votes
    .filter((id) => votesShown || isOwnVisible(id))
    .map((id) => (isOwnVisible(id) ? id : HIDDEN_VOTER));
};

/** Hides what a viewer may not know about the votes on a whole ballot. */
export const hideVotes = (
  ballot: ElectionDetails[],
  viewer: VoteViewer,
): ElectionDetails[] =>
  ballot.map(({ position, positionVotes, contestants }) => ({
    position,
    positionVotes: hidePositionVotes(positionVotes, viewer),
    contestants: contestants.map((contestant) => ({
      ...contestant,
      votes: hideContestantVotes(contestant.votes, viewer),
    })),
  }));
