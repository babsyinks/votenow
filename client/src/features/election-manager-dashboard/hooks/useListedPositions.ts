import type { AxiosRequestConfig } from "axios";
import type { PositionChange } from "features/election-manager-dashboard/helpers/positionEditor";
import { useRef, useState } from "react";

import { useChangeRequest } from "./useChangeRequest";

type PositionsByElection = Partial<Record<string, string[]>>;

const POSITIONS_URL = "/api/v1/election/positions";

const toRequest = (
  electionId: string,
  positions: string[],
  change?: PositionChange,
): AxiosRequestConfig => {
  if (!change) {
    return {
      method: "PUT",
      url: `${POSITIONS_URL}/order`,
      data: { electionId, positions },
    };
  }
  const { position, newName } = change;
  return newName === undefined
    ? { method: "DELETE", url: POSITIONS_URL, data: { electionId, position } }
    : {
        method: "PATCH",
        url: POSITIONS_URL,
        data: { electionId, position, name: newName },
      };
};

/**
 * Holds the positions listed for each election, and saves every change to a list, so voters see
 * them as listed. A change that can't be saved is undone. Calls onSaved after each save.
 */
export const useListedPositions = (onSaved: () => void) => {
  const [listed, setListed] = useState<PositionsByElection>({});
  const saved = useRef<PositionsByElection>({});
  const lastRequest = useRef<Promise<unknown>>(Promise.resolve());
  const { send } = useChangeRequest("The positions were not changed");

  /** Shows the new list at once. The change says if a position was renamed or deleted. */
  const list = async (
    electionId: string,
    positions: string[],
    change?: PositionChange,
  ) => {
    setListed((current) => ({ ...current, [electionId]: positions }));
    // One at a time, so that quick changes can't overtake each other.
    const request = lastRequest.current.then(() =>
      send({ params: toRequest(electionId, positions, change) }),
    );
    lastRequest.current = request;
    if (await request) {
      saved.current[electionId] = positions;
      onSaved();
      return;
    }
    // A later change replaces this one, so only the latest is undone.
    setListed((current) =>
      current[electionId] === positions
        ? { ...current, [electionId]: saved.current[electionId] }
        : current,
    );
  };

  return {
    /** The positions of each election that was changed since the page opened. */
    listed,
    list,
  };
};
