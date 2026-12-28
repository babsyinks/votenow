import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";
import type { ElectionSettings } from "features/election-manager-dashboard/types/election.type";
import { toast } from "sonner";

import { useManagedList } from "./useManagedList";
import type {
  ManagedElection,
  ManagedElectionList,
} from "../types/managedElectionTypes";

const ELECTIONS_URL = "/api/v1/admin/elections";

/**
 * Lists every organization's elections, searches them by name, renames them, saves their settings,
 * and deletes one or all of them.
 */
export const useManagedElections = () => {
  const { reloadAfter, ...list } =
    useManagedList<ManagedElectionList>(ELECTIONS_URL);
  const { isSaving, renameElection, saveElectionSettings, deleteElection } =
    useManagementActions();
  const { isSaving: isDeletingAll, send } = useChangeRequest<{
    deletedCount: number;
  }>("Nothing was deleted");

  const deleteAll = async () => {
    const deleted = await send({
      params: { method: "DELETE", url: ELECTIONS_URL },
    });
    if (deleted) toast.success(`Elections deleted: ${deleted.deletedCount}`);
    return Boolean(deleted);
  };

  return {
    ...list,
    isSaving: isSaving || isDeletingAll,
    renameElection: ({ electionId }: ManagedElection, name: string) =>
      reloadAfter(renameElection(electionId, name)),
    saveElectionSettings: (
      { electionId }: ManagedElection,
      settings: ElectionSettings,
    ) => reloadAfter(saveElectionSettings(electionId, settings)),
    deleteElection: ({ electionId, name }: ManagedElection) =>
      reloadAfter(deleteElection(electionId, name)),
    deleteAllElections: () => reloadAfter(deleteAll()),
  };
};
