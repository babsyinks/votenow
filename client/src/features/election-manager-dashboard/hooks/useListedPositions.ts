import { useAxios } from "hooks/useAxios";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type PositionsByElection = Record<string, string[]>;

/**
 * Holds the positions listed for each election, and saves their order whenever a list changes, so
 * voters see them as listed. A change that can't be saved is undone. Calls onSaved after each save.
 */
export const useListedPositions = (onSaved?: () => void) => {
  const [listed, setListed] = useState<PositionsByElection>({});
  const saved = useRef<PositionsByElection>({});
  const lastRequest = useRef<Promise<unknown>>(Promise.resolve());
  const { error, triggerRequest } = useAxios();

  useEffect(() => {
    if (error) {
      toast.error("The positions were not changed", {
        description: error.message,
      });
    }
  }, [error]);

  const list = async (electionId: string, positions: string[]) => {
    setListed((current) => ({ ...current, [electionId]: positions }));
    // One at a time, so that quick changes can't overtake each other.
    const request = lastRequest.current.then(() =>
      triggerRequest({
        params: {
          method: "PUT",
          url: "/api/v1/election/positions/order",
          data: { electionId, positions },
        },
      }),
    );
    lastRequest.current = request;
    if (await request) {
      saved.current[electionId] = positions;
      onSaved?.();
      return;
    }
    // A later change replaces this one, so only the latest is undone.
    setListed((current) =>
      current[electionId] === positions
        ? { ...current, [electionId]: saved.current[electionId] ?? [] }
        : current,
    );
  };

  return {
    /** The positions listed since the page opened. Elections without changes are missing. */
    listed,
    list,
  };
};
