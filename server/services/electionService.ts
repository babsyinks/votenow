import { Op } from "sequelize";

import type { ContestantsService } from "./contestantsService";
import type { ElectionSettingsService } from "./electionSettingsService";
import type { ElectionVotersService } from "./electionVotersService";
import type { KeyVotersService } from "./keyVotersService";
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
import {
  getVoterId,
  isKeyVoter,
  type ElectionVoter,
} from "../helpers/electionVoter";
import { failIfTaken } from "../helpers/failIfTaken";
import {
  hideContestantVotes,
  hidePositionVotes,
  hideVotes,
} from "../helpers/hideVotes";
import type {
  ContestantsAttributes,
  ContestantsCreationAttributes,
} from "../models/contestants";
import { Contestants } from "../models/contestants";
import type { ElectionCreationAttributes } from "../models/election";
import { Election } from "../models/election";
import generateCustomError from "../utils/generateCustomError";

export const createElectionService = ({
  electionSettingsService,
  electionVotersService,
  keyVotersService,
  votesService,
  contestantsService,
  timerService,
  ElectionModel = Election,
}: {
  electionSettingsService: ElectionSettingsService;
  electionVotersService: ElectionVotersService;
  keyVotersService: KeyVotersService;
  votesService: VotesService;
  contestantsService: ContestantsService;
  timerService: TimerService;
  ElectionModel?: typeof Election;
}) => {
  /** Refuses people who signed in another way than the election asks, or aren't on its list. */
  const failIfNotAllowed = async (
    voter: ElectionVoter,
    electionId: string,
  ): Promise<void> => {
    // Being signed in with a Voter ID and Key means they are on this election's list.
    if (isKeyVoter(voter)) return;
    if (await electionSettingsService.usesVoterKeys(electionId)) {
      generateCustomError("Voting here needs a Voter ID and Key", 403);
    }
    if (!(await electionVotersService.canVote(electionId, voter.email))) {
      generateCustomError(
        "Your email is not on this election's voter list",
        403,
      );
    }
  };

  return {
    async createElection(data: ElectionCreationAttributes): Promise<Election> {
      return ElectionModel.create(data);
    },

    /** Renames an election. Its voting link stays the same. */
    async renameElection(electionId: string, name: string): Promise<Election> {
      const election = await ElectionModel.findByPk(electionId);
      if (!election) return generateCustomError("Election not found", 404);
      return election
        .update({ name })
        .catch(failIfTaken("slug", "Another election already uses this name"));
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
      const [votedCounts, emailCounts, keyCounts] = await Promise.all([
        votesService.countVotersByElection(electionIds),
        electionVotersService.countByElection(electionIds),
        keyVotersService.countByElection(electionIds),
      ]);
      return elections.map((election) => {
        const { election_id: id, sign_in_method } = election;
        return toElectionOverview(
          election,
          votedCounts.get(id) ?? 0,
          // Without a Voter ID and Key nobody can vote there, so an empty list counts too.
          sign_in_method === "voter_key"
            ? (keyCounts.get(id) ?? 0)
            : emailCounts.get(id),
        );
      });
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
     * @returns Promise<ElectionDetails[]>
     */
    async getElectionSummary(electionId?: string): Promise<ElectionDetails[]> {
      const contestants = electionId
        ? await contestantsService.getAllContestants(electionId)
        : await contestantsService.getAllContestants();
      const votes = electionId
        ? await votesService.getAllVotes(electionId)
        : await votesService.getAllVotes();

      if (contestants.length === 0) return [];

      const election = electionId
        ? await ElectionModel.findByPk(electionId)
        : null;
      return getAllContestantsElectionDetails({
        contestants,
        votes,
        positionOrder: election?.position_order,
      });
    },

    /**
     * Returns an election's summary as a voter may see it. It never says who else voted. When votes
     * aren't shown, the only votes in it are the voter's own.
     */
    async getElectionForVoter(
      electionId: string,
      voter: ElectionVoter,
    ): Promise<{ electionData: ElectionDetails[]; votesShown: boolean }> {
      const [summary, votesShown] = await Promise.all([
        this.getElectionSummary(electionId),
        electionSettingsService.areVotesShown(electionId),
      ]);
      return {
        electionData: hideVotes(summary, {
          voterId: getVoterId(voter),
          votesShown,
          isOwnChoiceHidden: isKeyVoter(voter),
        }),
        votesShown,
      };
    },

    /**
     * Casts a vote for a contestant if the election is open, the voter may vote in it, and they
     * haven't already voted for the contestant's position.
     *
     * @param voter Who is voting
     * @param contestantId Id of the contestant
     * @param electionId Id of the ongoing election
     * @returns Object containing position and contestant votes. When votes aren't shown to voters,
     * they only include the voter's own. Other voters' ids are always replaced.
     */
    async castVote(
      voter: ElectionVoter,
      contestantId: string,
      electionId: string,
    ): Promise<{
      positionVotes: string[]; // one id for everyone who voted for the position
      contestantVotes: string[]; // one id for everyone who voted for the contestant
      votesShown: boolean;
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

      await failIfNotAllowed(voter, electionId);

      const voterId = getVoterId(voter);
      const { position } = contestant;
      let votes = await votesService.getAllVotes(electionId);
      if (userHasVoted(votes, voterId, position)) {
        generateCustomError("You have already voted for this position", 403);
      }

      await votesService.castVote({
        userId: voterId,
        contestantId,
        position,
        electionId,
      });

      votes = await votesService.getAllVotes(electionId);
      const votesShown =
        await electionSettingsService.areVotesShown(electionId);
      const viewer = {
        voterId,
        votesShown,
        isOwnChoiceHidden: isKeyVoter(voter),
      };

      return {
        positionVotes: hidePositionVotes(
          getAllVotesForAPosition({ votes, position }),
          viewer,
        ),
        contestantVotes: hideContestantVotes(
          getVotesForAContestant({ votes, contestantId }),
          viewer,
        ),
        votesShown,
      };
    },
  };
};

export default createElectionService;
