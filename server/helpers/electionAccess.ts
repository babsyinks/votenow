import { isKeyVoter, type ElectionVoter } from "./electionVoter";
import { isElectionManager } from "./isElectionManager";
import type { Election } from "../models/election";
import type { ElectionSettingsService } from "../services/electionSettingsService";
import type { ElectionVotersService } from "../services/electionVotersService";
import generateCustomError from "../utils/generateCustomError";

/** Tells the client that someone is signed in, but may not take part in the election. */
export const NOT_A_VOTER = "NOT_A_VOTER";

interface ElectionAccessDependencies {
  electionSettingsService: ElectionSettingsService;
  electionVotersService: ElectionVotersService;
  ElectionModel: typeof Election;
}

/** Creates the checks for who may vote in an election, and who may see it and its results. */
export const createElectionAccess = ({
  electionSettingsService,
  electionVotersService,
  ElectionModel,
}: ElectionAccessDependencies) => {
  /** Refuses people who signed in another way than the election asks, or aren't on its list. */
  const failIfCannotVote = async (
    voter: ElectionVoter,
    electionId: string,
  ): Promise<void> => {
    // Being signed in with a Voter ID and Key means they are on this election's list.
    if (isKeyVoter(voter)) return;
    if (await electionSettingsService.usesVoterKeys(electionId)) {
      generateCustomError(
        "Voting here needs a Voter ID and Key",
        403,
        NOT_A_VOTER,
      );
    }
    if (!(await electionVotersService.canVote(electionId, voter.email))) {
      generateCustomError(
        "Your email is not on this election's voter list",
        403,
        NOT_A_VOTER,
      );
    }
  };

  /** Checks if someone runs the election, as an admin or as one of its managers. */
  const canManage = async (
    voter: ElectionVoter,
    electionId: string,
  ): Promise<boolean> => {
    if (isKeyVoter(voter)) return false;
    if (voter.role === "admin") return true;
    const election = await ElectionModel.findByPk(electionId);
    return (
      election !== null &&
      (await isElectionManager(voter.user_id, election.organization_id))
    );
  };

  return {
    failIfCannotVote,

    /** Refuses people who can't vote, except those who run the election and may check it. */
    async failIfCannotOpen(
      voter: ElectionVoter,
      electionId: string,
    ): Promise<void> {
      if (await canManage(voter, electionId)) return;
      await failIfCannotVote(voter, electionId);
    },
  };
};
