import type { ContestantType } from "features/election/types/contestantType";
import type { ElectionCategory } from "features/election/types/electionCategoryType";

import type {
  ContestantResult,
  PositionResult,
} from "../types/positionResult.type";

/** The colors of the dial and the sliders. Those who share the first place differ in lightness. */
const LEADER_COLORS = ["#1d4ed8", "#fbbf24", "#0f2a6b"];
const OTHER_COLORS = ["#8fb0f5", "#b4c9f7"];

const byVotes = (a: ContestantType, b: ContestantType) =>
  b.votes.length - a.votes.length;

/** Ranks a position's contestants from the most votes to the fewest, and finds who won. */
export const getPositionResult = ({
  position,
  positionVotes,
  contestants,
}: ElectionCategory): PositionResult => {
  const totalVotes = positionVotes.length;
  const sorted = [...contestants].sort(byVotes);
  const highestVote = sorted[0]?.votes.length ?? 0;
  const leaderCount = sorted.filter(
    ({ votes }) => votes.length > 0 && votes.length === highestVote,
  ).length;

  const results = sorted.map(
    ({ contestant_id, surname, firstname, picture, votes }, index) => {
      const isLeader = index < leaderCount;
      const colors = isLeader ? LEADER_COLORS : OTHER_COLORS;
      return {
        id: contestant_id,
        name: `${surname} ${firstname}`,
        initials: `${surname.charAt(0)}${firstname.charAt(0)}`,
        picture,
        votes: votes.length,
        share: totalVotes ? votes.length / totalVotes : 0,
        // Contestants with as many votes share a place, and the places after it are skipped
        place: highestVote
          ? sorted.findIndex((c) => c.votes.length === votes.length) + 1
          : null,
        color: colors[(isLeader ? index : index - leaderCount) % colors.length],
      } satisfies ContestantResult;
    },
  );

  return {
    position,
    totalVotes,
    contestants: results,
    leaders: results.slice(0, leaderCount),
  };
};
