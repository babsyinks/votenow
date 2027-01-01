import { Op, col, fn, where } from "sequelize";

import type { ElectionSettings } from "./electionSettingsService";
import type { KeyChannel } from "../config/keyChannels";
import { deletePictures } from "../helpers/deletePictures";
import { getElectionStatus } from "../helpers/electionStatus";
import type { ElectionStatus } from "../helpers/electionStatus";
import { sequelize } from "../models";
import type { Contestants } from "../models/contestants";
import type { Election, SignInMethod } from "../models/election";
import type { Organization } from "../models/organization";
import type { Timer } from "../models/timer";
import type { Votes } from "../models/votes";

const MAX_LISTED_ELECTIONS = 50;

/** The details of an election that admins see when they look for one. */
export interface ManagedElection extends ElectionSettings {
  electionId: string;
  name: string;
  organizationName: string;
  status: ElectionStatus;
  signInMethod: SignInMethod;
  /** The ways managers can give voters their Voter ID and Key. */
  keyChannels: KeyChannel[];
}

export interface ManagedElectionList {
  elections: ManagedElection[];
  /** How many elections match, including any beyond those listed. */
  total: number;
}

interface ElectionManagementServiceDependencies {
  ContestantsModel: typeof Contestants;
  ElectionModel: typeof Election;
  OrganizationModel: typeof Organization;
  TimerModel: typeof Timer;
  VotesModel: typeof Votes;
}

const toManagedElection = (election: Election): ManagedElection => {
  const organization = election.get("Organization") as Organization | null;
  return {
    electionId: election.election_id,
    name: election.name,
    organizationName: organization?.name ?? "",
    status: getElectionStatus(election.get("Timer") as Timer | null),
    showLiveResults: election.show_live_results,
    allowVoteCancelling: election.allow_vote_cancelling,
    voteCountdownSeconds: election.vote_countdown_seconds,
    signInMethod: election.sign_in_method,
    keyChannels: election.key_channels,
  };
};

export const createElectionManagementService = ({
  ContestantsModel,
  ElectionModel,
  OrganizationModel,
  TimerModel,
  VotesModel,
}: ElectionManagementServiceDependencies) => {
  /**
   * Deletes elections for good. The database removes their contestants, dates and voter lists with
   * them, but doesn't link votes to elections, so those are deleted here. The contestants' pictures
   * aren't in the database, so they are deleted once the elections are gone.
   */
  const destroyElections = async (condition: { election_id?: string }) => {
    const { contestants, deletedCount } = await sequelize.transaction(
      async (transaction) => {
        const ofElections = { where: condition, transaction };
        const contestants = await ContestantsModel.findAll({
          ...ofElections,
          attributes: ["picture"],
        });
        await VotesModel.destroy(ofElections);
        const deletedCount = await ElectionModel.destroy(ofElections);
        return { contestants, deletedCount };
      },
    );
    void deletePictures(contestants.map(({ picture }) => picture));
    return deletedCount;
  };

  return {
    /**
     * Lists the elections of every organization by name, or those whose name contains the given
     * text, ignoring case.
     */
    async listElections(name = ""): Promise<ManagedElectionList> {
      const { rows, count } = await ElectionModel.findAndCountAll({
        where: where(fn("LOWER", col("Election.name")), {
          [Op.like]: `%${name.toLowerCase()}%`,
        }),
        include: [
          { model: OrganizationModel, attributes: ["name"] },
          { model: TimerModel, attributes: ["startDate", "endDate"] },
        ],
        order: [
          ["name", "ASC"],
          ["election_id", "ASC"],
        ],
        limit: MAX_LISTED_ELECTIONS,
      });
      return { elections: rows.map(toManagedElection), total: count };
    },

    /** Resolves to false when there is no such election. */
    async deleteElection(electionId: string): Promise<boolean> {
      return (await destroyElections({ election_id: electionId })) > 0;
    },

    /** Deletes every election of every organization, and returns how many there were. */
    async deleteAllElections(): Promise<number> {
      return destroyElections({});
    },
  };
};

export type ElectionManagementService = ReturnType<
  typeof createElectionManagementService
>;
export default createElectionManagementService;
