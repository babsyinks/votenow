import { RenameAndDelete } from "features/election-manager-dashboard/components/Dialogs/RenameAndDelete";
import { warnAboutElection } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";
import type { Election } from "features/election-manager-dashboard/types/election.type";

interface ElectionActionsProps {
  election: Election;
  onRenamed: () => void;
  onDeleted: () => void;
}

export const ElectionActions = ({
  election: { id, name, status },
  onRenamed,
  onDeleted,
}: ElectionActionsProps) => {
  const { isSaving, renameElection, deleteElection } = useManagementActions();

  const handleRename = async (newName: string) => {
    const isRenamed = await renameElection(id, newName);
    if (isRenamed) onRenamed();
    return isRenamed;
  };

  const handleDelete = async () => {
    if (await deleteElection(id, name)) onDeleted();
  };

  return (
    <RenameAndDelete
      name={name}
      kind="election"
      warning={warnAboutElection({ name, isLive: status === "live" })}
      isSaving={isSaving}
      onRename={handleRename}
      onDelete={handleDelete}
    />
  );
};
