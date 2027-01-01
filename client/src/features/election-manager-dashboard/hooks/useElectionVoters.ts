import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect } from "react";

import { useChangeRequest } from "./useChangeRequest";

interface SavedVoters {
  /** How many people were not on the list before. */
  addedCount: number;
  /** How many of an imported file's rows had no email address. */
  skippedCount?: number;
}

export const VOTERS_URL = "/api/v1/election/voters";

/**
 * Loads the emails on an election's voter list, and saves changes to it. They are null until they
 * have loaded. Calls onChange after each save. `addError` says why nobody could be added, and a
 * toast says why someone could not be removed. `isSaving` is for either, and `isAdding` for adding.
 */
export const useElectionVoters = (electionId: string, onChange: () => void) => {
  const {
    response,
    error: loadError,
    triggerRequest: requestVoters,
  } = useAxios<{ emails: string[] }>();
  const addition = useChangeRequest<SavedVoters>();
  const removal = useChangeRequest("The voter list was not changed");

  const reload = useCallback(
    () =>
      requestVoters({
        params: {
          method: "GET",
          url: `${VOTERS_URL}?electionId=${encodeURIComponent(electionId)}`,
        },
      }),
    [electionId, requestVoters],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  const reloadAfter = async <T>(change: Promise<T | null>) => {
    const saved = await change;
    if (saved) {
      void reload();
      onChange();
    }
    return saved;
  };

  return {
    emails: response?.emails ?? null,
    hasError: Boolean(loadError),
    isAdding: addition.isSaving,
    isSaving: addition.isSaving || removal.isSaving,
    reload,
    addError: addition.errorMessage,
    clearAddError: addition.clearError,
    /** Resolves to null when the voters could not be added. */
    add: (request: Parameters<typeof addition.send>[0]) =>
      reloadAfter(addition.send(request)),
    remove: (email: string) =>
      reloadAfter(
        removal.send({
          params: {
            method: "DELETE",
            url: VOTERS_URL,
            data: { electionId, email },
          },
        }),
      ),
  };
};

export type AddVoters = ReturnType<typeof useElectionVoters>["add"];
