import type { BallotPosition } from "features/election-manager-dashboard/types/election.type";

import { COMMON_POSITIONS } from "./commonPositions";

/** A position that was renamed, or deleted when it has no new name. */
export interface PositionChange {
  position: string;
  newName?: string;
}

/** Called with the new list, and with the change unless a position was only added or moved. */
export type OnPositionsChange = (
  positions: string[],
  change?: PositionChange,
) => void;

type OnProblem = (message: string) => void;

/** Returns whether a position's name was accepted. If it wasn't, onProblem gets what is wrong. */
export type SubmitPositionName = (
  name: string,
  onProblem: OnProblem,
) => boolean;

interface PositionEditorOptions {
  positions: string[];
  onChange: OnPositionsChange;
}

/** What a position's row needs for moving it up (-1) or down (1) the list. */
export interface MoveControls {
  isFirst: boolean;
  isLast: boolean;
  onMove: (step: -1 | 1) => void;
}

/** Ignores case, because "President" and "president" are one position on the ballot. */
export const isSamePosition = (position: string, other: string) =>
  position.toLowerCase() === other.toLowerCase();

export const countContestants = (ballot: BallotPosition[], position: string) =>
  ballot.find((entry) => isSamePosition(entry.position, position))?.contestants
    .length ?? 0;

const isListed = (name: string, positions: string[]) =>
  positions.some((position) => isSamePosition(position, name));

/** Says where a position is, or would be, on the list, e.g. "Treasurer is 2 of 3". */
export const describePlace = (
  position: string,
  index: number,
  positions: string[],
) => `${position} is ${index + 1} of ${positions.length}`;

/** The changes that can be made to an election's list of positions. */
export const createPositionEditor = ({
  positions,
  onChange,
}: PositionEditorOptions) => {
  const withoutPosition = (position: string) =>
    positions.filter((other) => other !== position);

  const isValid = (
    name: string,
    otherPositions: string[],
    onProblem: OnProblem,
  ) => {
    const isTaken = isListed(name, otherPositions);
    if (!name) onProblem("Position name cannot be empty");
    else if (isTaken) onProblem("This position already exists");
    return Boolean(name) && !isTaken;
  };

  const add: SubmitPositionName = (name, onProblem) => {
    if (!isValid(name, positions, onProblem)) return false;
    onChange([...positions, name]);
    return true;
  };

  /**
   * Moves a position to an index on the list, or as far as the list goes. Changes nothing if it is
   * already there. Returns where it is then, for telling screen readers.
   */
  const moveTo = (position: string, index: number) => {
    const to = Math.min(Math.max(index, 0), positions.length - 1);
    if (to !== positions.indexOf(position)) {
      const moved = withoutPosition(position);
      moved.splice(to, 0, position);
      onChange(moved);
    }
    return describePlace(position, to, positions);
  };

  return {
    /** The common positions that aren't on the list yet. */
    commonPositions: COMMON_POSITIONS.filter(
      (name) => !isListed(name, positions),
    ),
    add,
    /** Returns the same as add. */
    rename: (position: string, name: string, onProblem: OnProblem) => {
      if (!isValid(name, withoutPosition(position), onProblem)) return false;
      if (name === position) return true;
      onChange(
        positions.map((other) => (other === position ? name : other)),
        { position, newName: name },
      );
      return true;
    },
    remove: (position: string) =>
      onChange(withoutPosition(position), { position }),
    moveTo,
    /** Moves a position one place, and returns the same as moveTo. */
    move: (position: string, step: -1 | 1) =>
      moveTo(position, positions.indexOf(position) + step),
  };
};
