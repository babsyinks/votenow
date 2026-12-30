import { KEY_VOTERS_URL } from "features/election-manager-dashboard/helpers/keyDelivery";
import type { KeyVoterList } from "features/election-manager-dashboard/types/keyVoter.type";
import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect } from "react";

const REFRESH_DELAY = 5000;

/**
 * Loads the people who vote with a Voter ID and Key, and how they can be given their keys. It keeps
 * loading while keys are being sent, so managers can follow along.
 */
export const useKeyVoters = (electionId: string) => {
  const { response, error, triggerRequest } = useAxios<KeyVoterList>();

  const reload = useCallback(
    () =>
      triggerRequest({
        params: {
          method: "GET",
          url: `${KEY_VOTERS_URL}?electionId=${encodeURIComponent(electionId)}`,
        },
      }),
    [electionId, triggerRequest],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!response?.voters.some(({ status }) => status === "queued")) return;
    const timeout = setTimeout(reload, REFRESH_DELAY);
    return () => clearTimeout(timeout);
  }, [reload, response]);

  return { list: response, hasError: Boolean(error), reload };
};
