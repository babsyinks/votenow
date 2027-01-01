import {
  countContestants,
  type OnPositionsChange,
} from "features/election-manager-dashboard/helpers/positionEditor";
import { useListedPositions } from "features/election-manager-dashboard/hooks/useListedPositions";

import type { SetupElection } from "../types/electionSetupTypes";

/**
 * Holds what people can stand for in the chosen election, in the order voters see it. Calls onSaved
 * after each change is saved.
 */
export const useElectionPositions = (
  election: SetupElection | null,
  onSaved: () => void,
) => {
  const { listed, list } = useListedPositions(onSaved);
  const id = election?.election_id ?? "";

  const count = (position: string) =>
    countContestants(election?.ballot ?? [], position);

  const changePositions: OnPositionsChange = (...changes) =>
    void list(id, ...changes);

  return {
    positions: listed[id] ?? election?.positions ?? [],
    countContestants: count,
    /** Whether a position can't change because it is part of an election's final results. */
    isLocked: (position: string) =>
      election?.status === "active_election_ended" && count(position) > 0,
    changePositions,
  };
};

export type ElectionPositions = ReturnType<typeof useElectionPositions>;
