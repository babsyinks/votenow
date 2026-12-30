import { RenameAndDelete } from "features/election-manager-dashboard/components/Dialogs/RenameAndDelete";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { warnAboutOrganization } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import type { Organization } from "features/election-manager-dashboard/types/organization.type";
import { Plus } from "lucide-react";

interface OrganizationHeaderProps {
  organization: Organization;
  elections: Election[];
  /** Called after the organization is renamed or deleted. */
  onOrganizationChange: () => void;
  onCreateElection: () => void;
}

export const OrganizationHeader = ({
  organization: { id, name },
  elections,
  onOrganizationChange,
  onCreateElection,
}: OrganizationHeaderProps) => {
  const { isSaving, renameError, renameOrganization, deleteOrganization } =
    useManagementActions();

  const handleRename = async (newName: string) => {
    const isRenamed = await renameOrganization(id, newName);
    if (isRenamed) onOrganizationChange();
    return isRenamed;
  };

  const handleDelete = async () => {
    if (await deleteOrganization(id, name)) onOrganizationChange();
  };

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold tracking-tight">Elections</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="min-w-0 break-words text-muted-foreground">{name}</p>
          <RenameAndDelete
            name={name}
            kind="organization"
            warning={warnAboutOrganization({
              name,
              electionCount: elections.length,
              hasLiveElection: elections.some(
                ({ status }) => status === "live",
              ),
            })}
            isSaving={isSaving}
            onRename={handleRename}
            renameError={renameError}
            onDelete={handleDelete}
          />
        </div>
      </div>
      <Button onClick={onCreateElection}>
        <Plus aria-hidden="true" />
        Create election
      </Button>
    </div>
  );
};
