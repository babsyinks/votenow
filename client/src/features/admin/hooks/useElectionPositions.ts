import { isSamePosition } from "features/election-manager-dashboard/helpers/positionEditor";
import { useState } from "react";

import type { SetupElection } from "../types/electionSetupTypes";

type PositionsByElection = Record<string, string[]>;

const withoutRepeats = (positions: string[]) =>
  positions.filter(
    (position, index) =>
      positions.findIndex((other) => isSamePosition(other, position)) === index,
  );

/**
 * Holds what people can stand for in the chosen election. The server only stores a position with
 * its contestants, so the positions without any are kept here, for each election.
 */
export const useElectionPositions = (election: SetupElection | null) => {
  const [listed, setListed] = useState<PositionsByElection>({});
  const [filled, setFilled] = useState<PositionsByElection>({});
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
    setPositions: (positions: string[]) =>
      setListed((current) => ({ ...current, [id]: positions })),
    /** Locks a position once a contestant was added to it. */
    lockPosition: (position: string) =>
      setFilled((current) => ({
        ...current,
        [id]: [...(current[id] ?? []), position],
      })),
  };
};

export type ElectionPositions = ReturnType<typeof useElectionPositions>;
