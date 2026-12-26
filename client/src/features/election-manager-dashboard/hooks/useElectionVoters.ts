import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAxios, type UseAxiosReturn } from "hooks/useAxios";

type SaveRequest = Parameters<UseAxiosReturn["triggerRequest"]>[0];

interface SavedVoters {
  /** How many people were not on the list before. */
  addedCount: number;
  /** How many of an imported file's rows had no email address. */
  skippedCount?: number;
}

export const VOTERS_URL = "/api/v1/election/voters";

/**
 * Loads the emails on an election's voter list, and saves changes to it. They are null until they
 * have loaded. Calls onChange after each save, and shows why a save failed.
 */
export const useElectionVoters = (electionId: string, onChange: () => void) => {
  const [isSaving, setIsSaving] = useState(false);
  const {
    response,
    error: loadError,
    triggerRequest: requestVoters,
  } = useAxios<{ emails: string[] }>();
  const { error: saveError, triggerRequest } = useAxios<SavedVoters>();

  const reload = useCallback(() => {
    void requestVoters({
      params: {
        method: "GET",
        url: `${VOTERS_URL}?electionId=${encodeURIComponent(electionId)}`,
      },
    });
  }, [electionId, requestVoters]);

  useEffect(reload, [reload]);

  useEffect(() => {
    if (saveError) {
      toast.error("The voter list was not changed", {
        description: saveError.message,
      });
    }
  }, [saveError]);

  /** Resolves to null when the change could not be saved. */
  const save = async (request: SaveRequest) => {
    setIsSaving(true);
    const saved = await triggerRequest(request);
    setIsSaving(false);
    if (saved) {
      reload();
      onChange();
    }
    return saved;
  };

  return {
    emails: response?.emails ?? null,
    hasError: Boolean(loadError),
    isSaving,
    reload,
    save,
  };
};

export type SaveVoters = ReturnType<typeof useElectionVoters>["save"];
