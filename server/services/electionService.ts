import { Op } from "sequelize";

import type { ContestantsService } from "./contestantsService";
import type { ElectionVotersService } from "./electionVotersService";
import type { TimerService } from "./timerService";
import type { VotesService } from "./votesService";
import {
  userHasVoted,
  getAllVotesForAPosition,
  getVotesForAContestant,
  getAllContestantsElectionDetails,
} from "../helpers/electionHelpers";
import type { ElectionDetails } from "../helpers/electionHelpers";
import { toElectionOverview } from "../helpers/electionOverview";
import type { ElectionOverview } from "../helpers/electionOverview";
import { getElectionStatus, VOTING_REFUSALS } from "../helpers/electionStatus";
import type {
  ContestantsAttributes,
  ContestantsCreationAttributes,
} from "../models/contestants";
import { Contestants } from "../models/contestants";
import generateCustomError from "../utils/generateCustomError";
import type { ElectionCreationAttributes } from "../models/election";
import { Election } from "../models/election";
import type { UserAttributes } from "../models/user";

export const createElectionService = ({
  electionVotersService,
  votesService,
  contestantsService,
  timerService,
  ElectionModel = Election,
}: {
  electionVotersService: ElectionVotersService;
  votesService: VotesService;
  contestantsService: ContestantsService;
  timerService: TimerService;
  ElectionModel?: typeof Election;
}) => {
  return {
    async createElection(data: ElectionCreationAttributes): Promise<Election> {
      return ElectionModel.create(data);
    },

    /**
     * Returns an organization's elections, each with its schedule, ballot and number of voters.
     */
    async getElectionsByOrganization(
      organizationId: string,
    ): Promise<ElectionOverview[]> {
      const elections = await ElectionModel.findAll({
        where: { organization_id: organizationId },
        include: [{ association: "Timer" }, { association: "Contestants" }],
      });
      const electionIds = elections.map(({ election_id }) => election_id);
      const [votedCounts, voterCounts] = await Promise.all([
        votesService.countVotersByElection(electionIds),
        electionVotersService.countByElection(electionIds),
      ]);
      return elections.map((election) =>
        toElectionOverview(
          election,
          votedCounts.get(election.election_id) ?? 0,
          voterCounts.get(election.election_id),
        ),
      );
    },

    async findElectionByShortLink(shortLink: string): Promise<Election | null> {
      return ElectionModel.findOne({
        where: { short_link: { [Op.endsWith]: `/${shortLink}` } },
      });
    },
    /**
     * Create a new contestant.
     *
     * @param contestantData Details of the contestant to create
     * @returns Promise<ContestantsAttributes>
     */
    async createContestant(
      contestantData: ContestantsCreationAttributes,
    ): Promise<Contestants> {
      return contestantsService.createContestant(contestantData);
    },

    /**
     * Find a contestant by ID.
     *
     * @param contestant_id The id of the contestant
     * @returns Promise<ContestantsAttributes | null>
     */
    async findContestant(
      contestant_id: string,
    ): Promise<ContestantsAttributes | undefined> {
      return contestantsService.findContestantById(contestant_id);
    },

    /**
     * Returns a full summary of all contestants grouped by position with votes.
     *
     * @returns Promise<Record<ElectionDetails[] | ContestantsAttributes[]>
     */
    async getElectionSummary(
      electionId?: string,
    ): Promise<ElectionDetails[] | ContestantsAttributes[]> {
      const contestants = electionId
        ? await contestantsService.getAllContestants(electionId)
        : await contestantsService.getAllContestants();
      const votes = electionId
        ? await votesService.getAllVotes(electionId)
        : await votesService.getAllVotes();

      if (contestants.length === 0) {
        return contestants;
      }

      return getAllContestantsElectionDetails({ contestants, votes });
    },

    /**
     * Casts a vote for a contestant if the election is open, the user may vote in it, and they
     * haven't already voted for the contestant's position.
     *
     * @param voter The user who is voting
     * @param contestantId Id of the contestant
     * @param electionId Id of the ongoing election
     * @returns Object containing position and contestant vote counts
     */
    async castVote(
      { user_id: userId, email }: Pick<UserAttributes, "user_id" | "email">,
      contestantId: string,
      electionId: string,
    ): Promise<{
      positionVotes: string[]; // array of user ids that voted for contestants vying for a position
      contestantVotes: string[]; // array of user ids that voted for a contestant
    }> {
      const contestant =
        await contestantsService.findContestantById(contestantId);
      if (!contestant || contestant.election_id !== electionId) {
        return generateCustomError(
          "This contestant is not standing in this election",
          404,
        );
      }

      const timer = await timerService.findTimerByElectionId(electionId);
      const refusal = VOTING_REFUSALS[getElectionStatus(timer)];
      if (refusal) generateCustomError(refusal, 403);

      if (!(await electionVotersService.canVote(electionId, email))) {
        generateCustomError(
          "Your email is not on this election's voter list",
          403,
        );
      }

      const { position } = contestant;
      let votes = await votesService.getAllVotes(electionId);
      if (userHasVoted(votes, userId, position)) {
        generateCustomError("You have already voted for this position", 403);
      }

      await votesService.castVote({
        userId,
        contestantId,
        position,
        electionId,
      });

      votes = await votesService.getAllVotes(electionId);

      return {
        positionVotes: getAllVotesForAPosition({ votes, position }),
        contestantVotes: getVotesForAContestant({ votes, contestantId }),
      };
    },

    /**
     * Clears all votes and resets the timer.
     *
     * @returns Promise<void>
     */
    async clearElectionData(organizationId?: string): Promise<void> {
      if (!organizationId) {
        await votesService.clearVotes();
        await timerService.clearTimer();
        return;
      }

      const elections = await ElectionModel.findAll({
        where: { organization_id: organizationId },
        attributes: ["election_id"],
      });
      const electionIds = elections.map((election) => election.election_id);
      if (electionIds.length === 0) return;

      await votesService.clearVotes(electionIds);
      await timerService.clearTimer(electionIds);
    },
  };
};

export default createElectionService;
