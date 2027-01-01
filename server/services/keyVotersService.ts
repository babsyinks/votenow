import { fn, Op } from "sequelize";

import { checkTypedVoters, type SkippedRow } from "../helpers/checkTypedVoters";
import {
  toKeyVoterSummary,
  type KeyVoterSummary,
} from "../helpers/keyVoterSummary";
import type { KeyVoterRow } from "../helpers/readKeyVoterFile";
import {
  generateKey,
  generateVoterCode,
  hashKey,
  normalizeCode,
} from "../helpers/voterCodes";
import type { Election } from "../models/election";
import type { KeyVoter } from "../models/keyVoter";
import type { Votes } from "../models/votes";
import generateCustomError from "../utils/generateCustomError";
import isSameText from "../utils/isSameText";
import type { VoterSession } from "../utils/voterToken";

export interface AddedKeyVoters {
  added: KeyVoter[];
  skipped: SkippedRow[];
}

interface KeyVotersServiceDependencies {
  KeyVoterModel: typeof KeyVoter;
  ElectionModel: typeof Election;
  VotesModel: typeof Votes;
}

/**
 * Key voters service factory.
 *
 * Manages the people who vote with a Voter ID and Key, and their keys.
 */
export const createKeyVotersService = ({
  KeyVoterModel,
  ElectionModel,
  VotesModel,
}: KeyVotersServiceDependencies) => {
  /** Only finds voters while their election uses Voter IDs and Keys. */
  const inKeyElection = {
    model: ElectionModel,
    where: { sign_in_method: "voter_key" },
    required: true,
  };

  return {
    /** Adds voters to an election's list, and says why any others were skipped. */
    async addVoters(
      electionId: string,
      rows: KeyVoterRow[],
      { allowNameOnly }: { allowNameOnly: boolean },
    ): Promise<AddedKeyVoters> {
      const listed = await KeyVoterModel.findAll({
        where: { election_id: electionId },
      });
      const { accepted, skipped } = checkTypedVoters(
        rows,
        listed,
        allowNameOnly,
      );
      const takenCodes = new Set(listed.map(({ voter_code }) => voter_code));
      const added = await KeyVoterModel.bulkCreate(
        accepted.map((voter) => ({
          ...voter,
          election_id: electionId,
          voter_code: generateVoterCode(takenCodes),
        })),
      );
      return { added, skipped };
    },

    async listVoters(electionId: string): Promise<KeyVoterSummary[]> {
      const voters = await KeyVoterModel.findAll({
        where: { election_id: electionId },
        order: [
          ["name", "ASC"],
          ["createdAt", "ASC"],
        ],
      });
      return voters.map(toKeyVoterSummary);
    },

    async findVoter(electionId: string, keyVoterId: string): Promise<KeyVoter> {
      const voter = await KeyVoterModel.findOne({
        where: { election_id: electionId, key_voter_id: keyVoterId },
      });
      return voter ?? generateCustomError("Voter not found", 404);
    },

    /**
     * Takes a voter off an election's list, unless they have voted. Otherwise they could be added
     * again and vote twice.
     */
    async removeVoter(
      electionId: string,
      keyVoterId: string,
    ): Promise<KeyVoter> {
      const voter = await this.findVoter(electionId, keyVoterId);
      const voteCount = await VotesModel.count({
        where: { user_id: voter.ballot_id },
      });
      if (voteCount > 0) {
        generateCustomError(
          "This person has voted, so they can't be removed",
          409,
        );
      }
      await voter.destroy();
      return voter;
    },

    /** Counts the voters on each election's list. Elections without any are left out. */
    async countByElection(electionIds: string[]): Promise<Map<string, number>> {
      const rows = (await KeyVoterModel.findAll({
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

    /**
     * Gives a voter a new key and returns it. This is the only time it is known. Any key they had
     * stops working, and so does a session that was started with it.
     */
    async issueKey(voter: KeyVoter): Promise<string> {
      const key = generateKey();
      await voter.update({
        key_hash: hashKey(voter.key_voter_id, key),
        key_issued_at: new Date(),
      });
      return key;
    },

    /** Finds who a Voter ID and Key belong to. Resolves to null if either is wrong. */
    async findByCodes(
      electionId: string,
      typedVoterCode: string,
      typedKey: string,
    ): Promise<KeyVoter | null> {
      const voter = await KeyVoterModel.findOne({
        where: {
          election_id: electionId,
          voter_code: normalizeCode(typedVoterCode),
        },
        include: [inKeyElection],
      });
      if (!voter?.key_hash) return null;
      const hash = hashKey(voter.key_voter_id, normalizeCode(typedKey));
      return isSameText(hash, voter.key_hash) ? voter : null;
    },

    /** Finds the voter a session was started for, unless they were given a new key since. */
    async findBySession({
      electionId,
      keyVoterId,
      keyIssuedAt,
    }: VoterSession): Promise<KeyVoter | null> {
      const voter = await KeyVoterModel.findOne({
        where: { election_id: electionId, key_voter_id: keyVoterId },
        include: [inKeyElection],
      });
      return voter?.key_issued_at?.getTime() === keyIssuedAt ? voter : null;
    },
  };
};

export type KeyVotersService = ReturnType<typeof createKeyVotersService>;
export default createKeyVotersService;
