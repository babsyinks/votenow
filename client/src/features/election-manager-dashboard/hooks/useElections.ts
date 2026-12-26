import { useCallback, useEffect, useState } from "react";
import {
  toElections,
  type ElectionResponse,
} from "features/election-manager-dashboard/helpers/toElections";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { useAxios } from "hooks/useAxios";

/** Loads an organization's elections. They are null until that organization's have loaded. */
export const useElections = (organizationId?: string) => {
  const [loaded, setLoaded] = useState<{
    organizationId: string;
    elections: Election[];
  } | null>(null);
  const { error, triggerRequest } = useAxios<ElectionResponse[]>();

  const reload = useCallback(async () => {
    if (!organizationId) return;
    const result = await triggerRequest({
      params: {
        method: "GET",
        url: `/api/v1/election/organization/${organizationId}`,
      },
    });
    if (result) setLoaded({ organizationId, elections: toElections(result) });
  }, [organizationId, triggerRequest]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    elections:
      loaded && loaded.organizationId === organizationId
        ? loaded.elections
        : null,
    hasError: Boolean(error),
    reload,
  };
};
