import { isSamePosition } from "features/election-manager-dashboard/helpers/positionEditor";
import { useListedPositions } from "features/election-manager-dashboard/hooks/useListedPositions";
import { useState } from "react";

import type { SetupElection } from "../types/electionSetupTypes";

const withoutRepeats = (positions: string[]) =>
  positions.filter(
    (position, index) =>
      positions.findIndex((other) => isSamePosition(other, position)) === index,
  );

/**
 * Holds what people can stand for in the chosen election, in the order voters see it. The server
 * only returns positions with contestants, so those without any are kept here, for each election.
 */
export const useElectionPositions = (election: SetupElection | null) => {
  const { listed, list } = useListedPositions();
  const [filled, setFilled] = useState<Record<string, string[]>>({});
  const id = election?.election_id ?? "";

  const lockedPositions = [
    ...(election?.ballot ?? []).map(({ position }) => position),
    ...(filled[id] ?? []),
  ];

  return {
    positions: withoutRepeats([...(listed[id] ?? []), ...lockedPositions]),
    /** Whether a position has contestants, so it can no longer be renamed or removed. */
    isLocked: (position: string) =>
      lockedPositions.some((locked) => isSamePosition(locked, position)),
    setPositions: (positions: string[]) => void list(id, positions),
    /** Locks a position once a contestant was added to it. */
    lockPosition: (position: string) =>
      setFilled((current) => ({
        ...current,
        [id]: [...(current[id] ?? []), position],
      })),
  };
};

export type ElectionPositions = ReturnType<typeof useElectionPositions>;
