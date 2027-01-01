import { LoadStatus } from "features/election-manager-dashboard/components/ElectionManagerDashboard/LoadStatus";
import { ElectionDetail } from "features/election-manager-dashboard/components/Elections/ElectionDetail";
import { ElectionsOverview } from "features/election-manager-dashboard/components/Elections/ElectionsOverview";
import { useElections } from "features/election-manager-dashboard/hooks/useElections";
import type { Organization } from "features/election-manager-dashboard/types/organization.type";
import { useState } from "react";

interface OrganizationWorkspaceProps {
  organization: Organization;
  /** Called after the organization is renamed or deleted. */
  onOrganizationChange: () => void;
}

/** Shows an organization's elections, or the one the manager has opened. */
export const OrganizationWorkspace = ({
  organization,
  onOrganizationChange,
}: OrganizationWorkspaceProps) => {
  const { elections, hasError, reload } = useElections(organization.id);
  const [openElectionId, setOpenElectionId] = useState<string>();
  const openElection = elections?.find(({ id }) => id === openElectionId);

  if (!elections) {
    return (
      <LoadStatus
        label="this organization's elections"
        hasError={hasError}
        onRetry={reload}
      />
    );
  }
  if (openElection) {
    return (
      <ElectionDetail
        election={openElection}
        onChange={reload}
        onBack={() => {
          setOpenElectionId(undefined);
          void reload();
        }}
      />
    );
  }
  return (
    <ElectionsOverview
      organization={organization}
      elections={elections}
      onCreated={reload}
      onOrganizationChange={onOrganizationChange}
      onSelectElection={({ id }) => setOpenElectionId(id)}
    />
  );
};
