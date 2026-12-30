import { ElectionSettingsDialog } from "features/election-manager-dashboard/components/Dialogs/ElectionSettingsDialog";
import { RenameAndDelete } from "features/election-manager-dashboard/components/Dialogs/RenameAndDelete";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { warnAboutElection } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";
import type {
  Election,
  ElectionSettings,
} from "features/election-manager-dashboard/types/election.type";
import { Settings } from "lucide-react";

interface ElectionActionsProps {
  election: Election;
  /** Called after the election is renamed or its settings are saved. */
  onChange: () => void | Promise<void>;
  onDeleted: () => void;
}

export const ElectionActions = ({
  election: { id, name, status, showLiveResults },
  onChange,
  onDeleted,
}: ElectionActionsProps) => {
  const {
    isSaving,
    renameError,
    renameElection,
    saveElectionSettings,
    deleteElection,
  } = useManagementActions();

  const handleRename = async (newName: string) => {
    const isRenamed = await renameElection(id, newName);
    if (isRenamed) void onChange();
    return isRenamed;
  };

  const handleSaveSettings = async (settings: ElectionSettings) => {
    if (await saveElectionSettings(id, settings)) await onChange();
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
      renameError={renameError}
      onDelete={handleDelete}
    >
      <ElectionSettingsDialog
        trigger={
          <Button
            variant="outline"
            size="sm"
            aria-label={`Settings for ${name}`}
            disabled={isSaving}
          >
            <Settings aria-hidden="true" />
            Settings
          </Button>
        }
        electionName={name}
        settings={{ showLiveResults }}
        onSave={handleSaveSettings}
      />
    </RenameAndDelete>
  );
};
