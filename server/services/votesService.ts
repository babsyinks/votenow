import { col, fn, Op } from "sequelize";

import type { VoteTime } from "../helpers/votingPeriods";
import type { Votes } from "../models/votes";
import type { VotesAttributes, VotesCreationAttributes } from "../models/votes";

/**
 * Vote Service
 *
 * Provides methods to interact with the Votes model.
 */
export const createVotesService = (VotesModel: typeof Votes) => {
  return {
    /**
     * Fetch all votes.
     *
     * @returns {Promise<VotesAttributes[]>}
     */
    async getAllVotes(electionId?: string): Promise<VotesAttributes[]> {
      const votes = electionId
        ? await VotesModel.findAll({ where: { election_id: electionId } })
        : await VotesModel.findAll();
      return votes.map((vote) => vote.toJSON());
    },

    /**
     * Count how many people have voted in each election. Elections without votes are left out.
     */
    async countVotersByElection(
      electionIds: string[],
    ): Promise<Map<string, number>> {
      const rows = (await VotesModel.findAll({
        attributes: [
          "election_id",
          [fn("COUNT", fn("DISTINCT", col("user_id"))), "voters"],
        ],
        where: { election_id: { [Op.in]: electionIds } },
        group: ["election_id"],
        raw: true,
      })) as unknown as { election_id: string; voters: number | string }[];
      // Postgres returns counts as strings.
      return new Map(
        rows.map(({ election_id, voters }) => [election_id, Number(voters)]),
      );
    },

    /** Returns when each of an election's votes was cast, from the first to the last. */
    async getVoteTimes(electionId: string): Promise<VoteTime[]> {
      const votes = await VotesModel.findAll({
        attributes: ["user_id", "createdAt"],
        where: { election_id: electionId },
        order: [["createdAt", "ASC"]],
      });
      return votes.map(({ user_id, createdAt }) => ({
        voterId: user_id,
        castAt: createdAt,
      }));
    },

    /**
     * Create a new vote.
     *
     * @param {Object} param0
     * @param {string} param0.userId - The ID of the user casting the vote
     * @param {string} param0.contestantId - The ID of the contestant being voted for
     * @param {string} param0.position - The position the contestant is vying for
     * @param {string} [param0.electionId] - ID of the election where the user is voting
     *
     * @returns {Promise<Votes>}
     */
    async castVote({
      userId,
      contestantId,
      position,
      electionId,
    }: {
      userId: string;
      contestantId: string;
      position: string;
      electionId: string;
    }): Promise<Votes> {
      return VotesModel.create({
        user_id: userId,
        contestant_id: contestantId,
        position,
        election_id: electionId,
      } as VotesCreationAttributes);
    },
  };
};

export type VotesService = ReturnType<typeof createVotesService>;
export default createVotesService;
