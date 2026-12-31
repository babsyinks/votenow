import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";
import type { ElectionSettings } from "features/election-manager-dashboard/types/election.type";
import type { KeyChannel } from "features/election-manager-dashboard/types/keyVoter.type";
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
  const {
    isSaving,
    renameError,
    renameElection,
    saveElectionSettings,
    deleteElection,
  } = useManagementActions();
  const { isSaving: isDeletingAll, send } = useChangeRequest<{
    deletedCount: number;
  }>("Nothing was deleted");
  const channelChange = useChangeRequest("The settings were not changed");

  const deleteAll = async () => {
    const deleted = await send({
      params: { method: "DELETE", url: ELECTIONS_URL },
    });
    if (deleted) toast.success(`Elections deleted: ${deleted.deletedCount}`);
    return Boolean(deleted);
  };

  const setKeyChannels = async (
    electionId: string,
    keyChannels: KeyChannel[],
  ) =>
    Boolean(
      await channelChange.send(
        {
          params: {
            method: "PATCH",
            url: `${ELECTIONS_URL}/${electionId}/key-channels`,
            data: { keyChannels },
          },
        },
        "Settings saved",
      ),
    );

  return {
    ...list,
    isSaving: isSaving || isDeletingAll || channelChange.isSaving,
    renameError,
    renameElection: ({ electionId }: ManagedElection, name: string) =>
      reloadAfter(renameElection(electionId, name)),
    saveElectionSettings: (
      { electionId }: ManagedElection,
      settings: Partial<ElectionSettings>,
    ) => reloadAfter(saveElectionSettings(electionId, settings)),
    saveKeyChannels: (
      { electionId }: ManagedElection,
      keyChannels: KeyChannel[],
    ) => reloadAfter(setKeyChannels(electionId, keyChannels)),
    deleteElection: ({ electionId, name }: ManagedElection) =>
      reloadAfter(deleteElection(electionId, name)),
    deleteAllElections: () => reloadAfter(deleteAll()),
  };
};
