import { deletePictures } from "../helpers/deletePictures";
import { toElectionOverview } from "../helpers/electionOverview";
import type { ElectionOverview } from "../helpers/electionOverview";
import { CONTESTANT_LOCKS } from "../helpers/electionStatus";
import { isSamePosition } from "../helpers/positionOrder";
import { sequelize } from "../models";
import type { Contestants, ContestantsAttributes } from "../models/contestants";
import type { Election } from "../models/election";
import type { Votes } from "../models/votes";
import generateCustomError from "../utils/generateCustomError";

/** What can be edited about a contestant. Without a picture, they keep the one they have. */
export type ContestantChanges = Omit<
  ContestantsAttributes,
  "contestant_id" | "election_id" | "picture"
> &
  Partial<Pick<ContestantsAttributes, "picture">>;

interface BallotServiceDependencies {
  ElectionModel: typeof Election;
  ContestantsModel: typeof Contestants;
  VotesModel: typeof Votes;
}

/**
 * Ballot service factory.
 *
 * Changes an election's positions and contestants, and refuses changes that would affect people who
 * are voting or results that are final.
 */
export const createBallotService = ({
  ElectionModel,
  ContestantsModel,
  VotesModel,
}: BallotServiceDependencies) => {
  const loadElection = async (
    electionId: string,
  ): Promise<ElectionOverview> => {
    const election = await ElectionModel.findByPk(electionId, {
      include: [{ association: "Timer" }, { association: "Contestants" }],
    });
    return election
      ? toElectionOverview(election, 0)
      : generateCustomError("Election not found", 404);
  };

  const loadForPositionChange = async (electionId: string) => {
    const election = await loadElection(electionId);
    if (election.status === "active_election_live") {
      generateCustomError(
        "Positions can't be changed while voting is open",
        403,
      );
    }
    return election;
  };

  const loadForContestantChange = async (
    electionId: string,
    contestantId: string,
  ) => {
    const { status, ballot, positions } = await loadElection(electionId);
    const refusal = CONTESTANT_LOCKS[status];
    if (refusal) generateCustomError(refusal, 403);

    const contestant = ballot
      .flatMap(({ contestants }) => contestants)
      .find(({ contestant_id }) => contestant_id === contestantId);
    return {
      positions,
      contestant:
        contestant ?? generateCustomError("Contestant not found", 404),
    };
  };

  /** Finds the people standing for a position. */
  const findStanding = (
    { ballot }: ElectionOverview,
    position: string,
  ): ContestantsAttributes[] =>
    ballot.find((entry) => isSamePosition(entry.position, position))
      ?.contestants ?? [];

  return {
    /**
     * Saves an election's positions in the order voters see them. They may include positions that
     * have no contestants yet.
     */
    async setPositionOrder(
      electionId: string,
      positions: string[],
    ): Promise<void> {
      await loadForPositionChange(electionId);
      await ElectionModel.update(
        { position_order: positions },
        { where: { election_id: electionId } },
      );
    },

    /** Renames a position, for its contestants and any votes for them too. */
    async renamePosition(
      electionId: string,
      position: string,
      name: string,
    ): Promise<void> {
      const election = await loadForPositionChange(electionId);
      const { status, positions } = election;
      const isRenamed = (other: string) => isSamePosition(other, position);
      if (!positions.some(isRenamed)) {
        generateCustomError("Position not found", 404);
      }
      if (
        positions.some(
          (other) => !isRenamed(other) && isSamePosition(other, name),
        )
      ) {
        generateCustomError("This position already exists", 409);
      }
      const standing = findStanding(election, position);
      if (status === "active_election_ended" && standing.length > 0) {
        generateCustomError(
          "A position with contestants can't be renamed once voting has closed",
          403,
        );
      }

      const contestant_id = standing.map(
        (contestant) => contestant.contestant_id,
      );
      await sequelize.transaction(async (transaction) => {
        const ofPosition = { where: { contestant_id }, transaction };
        await ContestantsModel.update({ position: name }, ofPosition);
        await VotesModel.update({ position: name }, ofPosition);
        await ElectionModel.update(
          {
            position_order: positions.map((other) =>
              isRenamed(other) ? name : other,
            ),
          },
          { where: { election_id: electionId }, transaction },
        );
      });
    },

    /** Deletes a position nobody is standing for. */
    async deletePosition(electionId: string, position: string): Promise<void> {
      const election = await loadForPositionChange(electionId);
      if (findStanding(election, position).length > 0) {
        generateCustomError(
          `Remove all contestants for ${position} before deleting this position`,
          409,
        );
      }
      await ElectionModel.update(
        {
          position_order: election.positions.filter(
            (other) => !isSamePosition(other, position),
          ),
        },
        { where: { election_id: electionId } },
      );
    },

    /**
     * Edits a contestant. They can't move to another position once people have voted for them. A
     * new picture replaces the one they have, which is deleted.
     */
    async updateContestant(
      electionId: string,
      contestantId: string,
      changes: ContestantChanges,
    ): Promise<void> {
      const { contestant, positions } = await loadForContestantChange(
        electionId,
        contestantId,
      );
      const where = { contestant_id: contestantId };
      if (
        !isSamePosition(contestant.position, changes.position) &&
        (await VotesModel.count({ where })) > 0
      ) {
        generateCustomError(
          "People have voted for this contestant, so their position can't be changed",
          409,
        );
      }
      await sequelize.transaction(async (transaction) => {
        // Otherwise a position would be lost with the last contestant who leaves it.
        await ElectionModel.update(
          { position_order: positions },
          { where: { election_id: electionId }, transaction },
        );
        await ContestantsModel.update(changes, { where, transaction });
      });
      if (changes.picture) void deletePictures([contestant.picture]);
    },

    /**
     * Deletes a contestant with their picture and any votes for them. Their position stays on the
     * list.
     */
    async deleteContestant(
      electionId: string,
      contestantId: string,
    ): Promise<void> {
      const { contestant, positions } = await loadForContestantChange(
        electionId,
        contestantId,
      );
      const where = { contestant_id: contestantId };
      await sequelize.transaction(async (transaction) => {
        await ElectionModel.update(
          { position_order: positions },
          { where: { election_id: electionId }, transaction },
        );
        // The database doesn't link votes to contestants, so they are deleted here.
        await VotesModel.destroy({ where, transaction });
        await ContestantsModel.destroy({ where, transaction });
      });
      void deletePictures([contestant.picture]);
    },
  };
};

export type BallotService = ReturnType<typeof createBallotService>;
export default createBallotService;
