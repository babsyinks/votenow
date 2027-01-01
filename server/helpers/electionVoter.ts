import type { KeyVoterAttributes } from "../models/keyVoter";
import type { UserAttributesWithRoles } from "../models/user";

/** Someone who votes: a user, or a person who signed in with a Voter ID and Key. */
export type ElectionVoter =
  | Pick<UserAttributesWithRoles, "user_id" | "email" | "role">
  | Pick<KeyVoterAttributes, "ballot_id">;

/** Tells if someone signed in with a Voter ID and Key instead of an account. */
export const isKeyVoter = (
  voter: ElectionVoter,
): voter is Pick<KeyVoterAttributes, "ballot_id"> => "ballot_id" in voter;

/** Returns the id that a voter's votes are saved under. */
export const getVoterId = (voter: ElectionVoter): string =>
  isKeyVoter(voter) ? voter.ballot_id : voter.user_id;
