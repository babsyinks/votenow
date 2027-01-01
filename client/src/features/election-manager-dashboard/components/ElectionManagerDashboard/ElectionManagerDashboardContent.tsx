import { CreateOrganizationDialog } from "features/election-manager-dashboard/components/Organizations/CreateOrganizationDialog";
import { EmptyOrganizations } from "features/election-manager-dashboard/components/Organizations/EmptyOrganizations";
import { OrganizationWorkspace } from "features/election-manager-dashboard/components/Organizations/OrganizationWorkspace";
import { PaidPlanDialog } from "features/election-manager-dashboard/components/Organizations/PaidPlanDialog";
import { useOrganizations } from "features/election-manager-dashboard/hooks/useOrganizations";
import type { Manager } from "features/election-manager-dashboard/types/managementAccess.type";
import type { Organization } from "features/election-manager-dashboard/types/organization.type";
import { useState } from "react";

import { ElectionManagerDashboardLayout } from "./ElectionManagerDashboardLayout";
import { LoadStatus } from "./LoadStatus";
import { Sidebar } from "./Sidebar";

interface ElectionManagerDashboardContentProps {
  manager: Manager;
  canCreateOrganizations: boolean;
}

export const ElectionManagerDashboardContent = ({
  manager,
  canCreateOrganizations,
}: ElectionManagerDashboardContentProps) => {
  const { organizations, hasError, reload, addOrganization } =
    useOrganizations();
  const [selectedId, setSelectedId] = useState<string>();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const organization =
    organizations?.find(({ id }) => id === selectedId) ?? organizations?.[0];
  const openCreateDialog = () => setIsCreateDialogOpen(true);

  const handleCreateOrganization = (created: Organization) => {
    addOrganization(created);
    setSelectedId(created.id);
  };

  const handleOrganizationChange = () => {
    // A new name can change which organization comes first, so keep this one open.
    setSelectedId(organization?.id);
    void reload();
  };

  return (
    <ElectionManagerDashboardLayout
      sidebar={
        <Sidebar
          manager={manager}
          organizations={organizations ?? []}
          selectedId={organization?.id}
          onSelectOrganization={setSelectedId}
          onCreateOrganization={openCreateDialog}
        />
      }
    >
      {organization && (
        <OrganizationWorkspace
          key={organization.id}
          organization={organization}
          onOrganizationChange={handleOrganizationChange}
        />
      )}
      {!organizations && (
        <LoadStatus
          label="your organizations"
          hasError={hasError}
          onRetry={reload}
        />
      )}
      {organizations && !organization && (
        <EmptyOrganizations
          onCreateOrganization={
            canCreateOrganizations ? openCreateDialog : undefined
          }
        />
      )}
      {canCreateOrganizations ? (
        <CreateOrganizationDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          onCreateOrganization={handleCreateOrganization}
        />
      ) : (
        <PaidPlanDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        />
      )}
    </ElectionManagerDashboardLayout>
  );
};
