import { fn, Op } from "sequelize";
import isEmail from "validator/lib/isEmail";

import { getElectionStatus } from "../helpers/electionStatus";
import { sequelize } from "../models";
import type { ElectionVoter } from "../models/electionVoter";
import type { Timer } from "../models/timer";
import generateCustomError from "../utils/generateCustomError";

export interface SavedVoters {
  /** How many people were not on the list before. */
  addedCount: number;
  /** How many people are on the list now. */
  voterCount: number;
}

interface ElectionVotersServiceDependencies {
  ElectionVoterModel: typeof ElectionVoter;
  TimerModel: typeof Timer;
}

const normalize = (email: string) => email.trim().toLowerCase();

/**
 * Election voters service factory.
 *
 * Manages who may vote in each election. An election without a list is open to every signed-in
 * user.
 */
export const createElectionVotersService = ({
  ElectionVoterModel,
  TimerModel,
}: ElectionVotersServiceDependencies) => {
  return {
    /** Adds people to an election's list, skipping those already on it. */
    async addVoters(
      electionId: string,
      emails: string[],
    ): Promise<SavedVoters> {
      const uniqueEmails = [...new Set(emails.map(normalize))];
      const invalidEmail = uniqueEmails.find((email) => !isEmail(email));
      if (invalidEmail !== undefined) {
        generateCustomError(`"${invalidEmail}" is not an email address`, 400);
      }

      const where = { election_id: electionId };
      const previousCount = await ElectionVoterModel.count({ where });
      await ElectionVoterModel.bulkCreate(
        uniqueEmails.map((email) => ({ election_id: electionId, email })),
        { ignoreDuplicates: true },
      );
      const voterCount = await ElectionVoterModel.count({ where });
      return { addedCount: voterCount - previousCount, voterCount };
    },

    /** Returns the emails on an election's list in alphabetical order. */
    async getVoters(electionId: string): Promise<string[]> {
      const voters = await ElectionVoterModel.findAll({
        where: { election_id: electionId },
        order: ["email"],
      });
      return voters.map(({ email }) => email);
    },

    /**
     * Takes a person off an election's list. While voting is open it refuses to remove the last
     * one, because without a list anyone with an account could vote.
     */
    async removeVoter(electionId: string, email: string): Promise<void> {
      const where = { election_id: electionId };
      await sequelize.transaction(async (transaction) => {
        // The lock makes removals wait for each other. Otherwise two people could each remove one
        // of the last two voters at the same time.
        const timer = await TimerModel.findOne({
          where,
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        const removedCount = await ElectionVoterModel.destroy({
          where: { ...where, email: normalize(email) },
          transaction,
        });
        if (
          removedCount > 0 &&
          getElectionStatus(timer) === "active_election_live" &&
          (await ElectionVoterModel.count({ where, transaction })) === 0
        ) {
          // This also undoes the removal.
          generateCustomError(
            "The last voter can't be removed while voting is open, because anyone with an " +
              "account could vote then",
            409,
          );
        }
      });
    },

    /** Counts the people on each election's list. Elections without a list are left out. */
    async countByElection(electionIds: string[]): Promise<Map<string, number>> {
      const rows = (await ElectionVoterModel.findAll({
        attributes: ["election_id", [fn("COUNT", "*"), "voters"]],
        where: { election_id: { [Op.in]: electionIds } },
        group: ["election_id"],
        raw: true,
      })) as unknown as { election_id: string; voters: number | string }[];
      // Postgres returns counts as strings.
      return new Map(
        rows.map(({ election_id, voters }) => [election_id, Number(voters)]),
      );
    },

    /** Returns the ids of the elections whose lists include this email. */
    async getElectionIdsForEmail(email: string): Promise<string[]> {
      const voters = await ElectionVoterModel.findAll({
        where: { email: normalize(email) },
      });
      return voters.map(({ election_id }) => election_id);
    },

    /** Checks if a person is on an election's list, or if the election has none. */
    async canVote(electionId: string, email: string): Promise<boolean> {
      const where = { election_id: electionId };
      const isListed = await ElectionVoterModel.count({
        where: { ...where, email: normalize(email) },
      });
      return isListed > 0 || (await ElectionVoterModel.count({ where })) === 0;
    },
  };
};

export type ElectionVotersService = ReturnType<
  typeof createElectionVotersService
>;
export default createElectionVotersService;
