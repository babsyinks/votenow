import type { ContestantsService } from "./contestantsService";
import type { ElectionSettingsService } from "./electionSettingsService";
import type { ElectionVotersService } from "./electionVotersService";
import { createElectionAccess } from "../helpers/electionAccess";
import {
  toElectionOverview,
  type ElectionOverview,
} from "../helpers/electionOverview";
import type { ElectionVoter } from "../helpers/electionVoter";
import type { Election } from "../models/election";
import type { Organization } from "../models/organization";
import generateCustomError from "../utils/generateCustomError";

/** The texts about a contestant, which voters ask for one at a time. */
export type ContestantText = "profile" | "manifesto";

/** An election's contestants by position, without their manifestos and profiles. */
export interface ElectionContestants extends Pick<
  ElectionOverview,
  "startDate" | "endDate" | "ballot"
> {
  organizationName: string;
}

interface ContestantProfilesServiceDependencies {
  contestantsService: ContestantsService;
  electionSettingsService: ElectionSettingsService;
  electionVotersService: ElectionVotersService;
  ElectionModel: typeof Election;
}

/**
 * Contestant profiles service factory.
 *
 * Tells voters who is contesting, before, during and after voting. Only the people who may open an
 * election can see them.
 */
export const createContestantProfilesService = ({
  contestantsService,
  electionSettingsService,
  electionVotersService,
  ElectionModel,
}: ContestantProfilesServiceDependencies) => {
  const { failIfCannotOpen } = createElectionAccess({
    electionSettingsService,
    electionVotersService,
    ElectionModel,
  });

  return {
    async getContestantsForVoter(
      electionId: string,
      voter: ElectionVoter,
    ): Promise<ElectionContestants> {
      await failIfCannotOpen(voter, electionId);
      const election = await ElectionModel.findByPk(electionId, {
        include: [
          { association: "Timer" },
          { association: "Organization", attributes: ["name"] },
          {
            association: "Contestants",
            attributes: [
              "contestant_id",
              "firstname",
              "surname",
              "position",
              "picture",
            ],
          },
        ],
      });
      if (!election) return generateCustomError("Election not found", 404);

      const { startDate, endDate, ballot } = toElectionOverview(election, 0);
      const organization = election.get("Organization") as Organization | null;
      return {
        organizationName: organization?.name ?? "",
        startDate,
        endDate,
        ballot,
      };
    },

    /** Returns a contestant's profile or manifesto as HTML. It is empty when they have none. */
    async getTextForVoter(
      text: ContestantText,
      electionId: string,
      contestantId: string,
      voter: ElectionVoter,
    ): Promise<string> {
      await failIfCannotOpen(voter, electionId);
      const contestant =
        await contestantsService.findContestantById(contestantId);
      if (contestant?.election_id !== electionId) {
        return generateCustomError("Contestant not found", 404);
      }
      return contestant[text] ?? "";
    },
  };
};

export type ContestantProfilesService = ReturnType<
  typeof createContestantProfilesService
>;
export default createContestantProfilesService;
