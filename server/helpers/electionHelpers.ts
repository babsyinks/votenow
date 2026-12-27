import { sortByPositionOrder } from "./positionOrder";
import positionRank from "../config/electionPositionRank";
import type { ContestantsAttributes } from "../models/contestants";
import type { VotesAttributes } from "../models/votes";

export type ElectionDetails = {
  positionVotes: string[];
  position: string;
  contestants: (ContestantsAttributes & { votes: string[] })[];
};

/**
 * creates array of same length as all keys of positionRank object, then fills it with null.
 */
const _initializeArrayOfContestants = (): (ElectionDetails | null)[] => {
  return new Array(Object.keys(positionRank).length).fill(null);
};

/**
 * Gets the current rank of a position. The ranks are arranged in ascending order between 0 and 10.
 */
const _getCurrentPositionRank = (
  contestant: ContestantsAttributes,
): number | undefined => {
  const rank = positionRank[contestant.position.toLowerCase()];
  return Number.isInteger(rank) ? rank : undefined;
};

/**
 * Compares positions by name only, because "President" and "president" are one position on the
 * ballot.
 */
const _isSamePosition = (position: string, other: string): boolean =>
  position.toLowerCase() === other.toLowerCase();

/**
 * Filters the voting data based on a property (e.g., position, contestant_id).
 */
const _filterVotesByProperty = ({
  votes,
  property,
  value,
  isMatch = (voteValue, wanted) => voteValue === wanted,
}: {
  votes: VotesAttributes[];
  property: "position" | "contestant_id";
  value: string | undefined;
  isMatch?: (voteValue: string, wanted: string) => boolean;
}): VotesAttributes[] => {
  if (value === undefined)
    throw new Error(`value set to filter ${property} shouldn't be undefined`);
  return votes.filter((voteDetails) => isMatch(voteDetails[property], value));
};

/**
 * Returns an array of voter ids from vote objects.
 */
const _getAllVotersId = (voters: VotesAttributes[]): string[] => {
  return voters.map((voteDetails) => voteDetails.user_id);
};

/**
 * Returns all votes for a position.
 */
export const getAllVotesForAPosition = ({
  votes,
  contestant,
  position,
}: {
  votes: VotesAttributes[];
  contestant?: ContestantsAttributes;
  position?: string;
}): string[] => {
  return _getAllVotersId(
    _filterVotesByProperty({
      votes,
      property: "position",
      value: position || contestant?.position,
      isMatch: _isSamePosition,
    }),
  );
};

/**
 * Returns all votes for a given contestant.
 */
export const getVotesForAContestant = ({
  votes,
  contestant,
  contestantId,
}: {
  votes: VotesAttributes[];
  contestant?: ContestantsAttributes;
  contestantId?: string;
}): string[] => {
  return _getAllVotersId(
    _filterVotesByProperty({
      votes,
      property: "contestant_id",
      value: contestantId || contestant?.contestant_id,
    }),
  );
};

/**
 * Builds the contestant object with votes.
 */
const _buildContestantsObj = ({
  votes,
  contestant,
}: {
  votes: VotesAttributes[];
  contestant: ContestantsAttributes;
}): ContestantsAttributes & { votes: string[] } => {
  const contestantVote = getVotesForAContestant({
    votes,
    contestant,
  });
  return { votes: contestantVote, ...contestant };
};

/**
 * Builds election details for a contestant's position.
 */
const _buildElectionDetailsObj = ({
  votes,
  contestant,
}: {
  votes: VotesAttributes[];
  contestant: ContestantsAttributes;
}): ElectionDetails => {
  const updatedContestant = _buildContestantsObj({
    votes,
    contestant,
  });

  return {
    positionVotes: getAllVotesForAPosition({
      votes,
      contestant: updatedContestant,
    }),
    position: updatedContestant.position,
    contestants: [updatedContestant],
  };
};

/**
 * Returns a contestant from a list based on contestant_id.
 */
const _findContestant = (
  contestants: (ContestantsAttributes & { votes: string[] })[],
  contestant: ContestantsAttributes,
): (ContestantsAttributes & { votes: string[] }) | undefined => {
  return contestants.find(
    ({ contestant_id }) => contestant_id === contestant.contestant_id,
  );
};

/**
 * Groups contestants by position and attaches vote count per contestant. Positions come in the
 * election's saved order, if it has one.
 */
export const getAllContestantsElectionDetails = ({
  contestants,
  votes,
  positionOrder,
}: {
  contestants: ContestantsAttributes[];
  votes: VotesAttributes[];
  positionOrder?: string[] | null;
}): ElectionDetails[] => {
  const rankedPositions = _initializeArrayOfContestants();
  const customPositions = new Map<string, ElectionDetails>();

  for (let contestant of contestants) {
    const rank = _getCurrentPositionRank(contestant);
    let electionDetailsObj: ElectionDetails | null | undefined;

    if (rank === undefined) {
      const positionKey = contestant.position.toLowerCase();
      electionDetailsObj = customPositions.get(positionKey);
      if (!electionDetailsObj) {
        customPositions.set(
          positionKey,
          _buildElectionDetailsObj({ votes, contestant }),
        );
        continue;
      }
    } else {
      electionDetailsObj = rankedPositions[rank];
      if (!electionDetailsObj) {
        rankedPositions[rank] = _buildElectionDetailsObj({
          votes,
          contestant,
        });
        continue;
      }
    }

    if (!_findContestant(electionDetailsObj.contestants, contestant)) {
      const updated = _buildContestantsObj({
        votes,
        contestant,
      });
      electionDetailsObj.contestants.push(updated);
    }
  }

  const ballot = [
    ...rankedPositions.filter(
      (contestantObj): contestantObj is ElectionDetails =>
        contestantObj !== null,
    ),
    ...customPositions.values(),
  ];
  return sortByPositionOrder(ballot, positionOrder);
};

/**
 * Checks if a user has already voted for a position. Letter case is ignored, as it is when
 * contestants are grouped by position on the ballot.
 */
export const userHasVoted = (
  votes: VotesAttributes[],
  userId: string,
  position: string,
): boolean => {
  return votes.some(
    (vote) =>
      vote.user_id === userId && _isSamePosition(vote.position, position),
  );
};
