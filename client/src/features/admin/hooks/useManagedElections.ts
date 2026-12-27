import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import type {
  ManagedElection,
  ManagedElectionList,
} from "../types/managedElectionTypes";

/** Lists every organization's elections, searches them by name, and deletes one or all of them. */
export const useManagedElections = () => {
  const [name, setName] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const { response, error, triggerRequest } = useAxios<ManagedElectionList>();
  const { error: deleteError, triggerRequest: requestDeletion } = useAxios<{
    deletedCount?: number;
  }>();

  const load = useCallback(
    () =>
      triggerRequest({
        params: {
          method: "GET",
          url: "/api/v1/admin/elections",
          params: { name },
        },
      }),
    [name, triggerRequest],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (deleteError) {
      toast.error("Nothing was deleted", { description: deleteError.message });
    }
  }, [deleteError]);

  const remove = async (url: string, data?: object) => {
    setIsDeleting(true);
    const deleted = await requestDeletion({
      params: { method: "DELETE", url, data },
    });
    if (deleted) await load();
    setIsDeleting(false);
    return deleted;
  };

  const deleteElection = async ({
    electionId,
    name: title,
  }: ManagedElection) => {
    if (await remove("/api/v1/election/delete", { electionId })) {
      toast.success(`${title} was deleted`);
    }
  };

  const deleteAllElections = async () => {
    const deleted = await remove("/api/v1/admin/elections");
    if (deleted) {
      toast.success(`Elections deleted: ${deleted.deletedCount ?? 0}`);
    }
  };

  return {
    list: response,
    error,
    /** The name being searched for. Empty when every election is listed. */
    name,
    isDeleting,
    search: setName,
    deleteElection,
    deleteAllElections,
  };
};
