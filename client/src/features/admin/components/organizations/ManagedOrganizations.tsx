import { warnAboutOrganization } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";

import { useManagedList } from "../../hooks/useManagedList";
import type { ManagedOrganizationList } from "../../types/managedOrganizationTypes";
import ManagedList from "../managed/ManagedList";
import ManagedRow from "../managed/ManagedRow";

/** Lists organizations to pick from or search, and renames or deletes them. */
export default function ManagedOrganizations() {
  const { list, error, name, search, reloadAfter } =
    useManagedList<ManagedOrganizationList>("/api/v1/admin/organizations");
  const { isSaving, renameOrganization, deleteOrganization } =
    useManagementActions();

  return (
    <ManagedList
      items="organizations"
      searchLabel="Organization name"
      name={name}
      total={list?.total}
      errorMessage={error?.message}
      onSearch={search}
    >
      {list?.organizations.map((organization) => {
        const { organizationId, electionCount } = organization;
        return (
          <ManagedRow
            key={organizationId}
            name={organization.name}
            details={`${electionCount} ${electionCount === 1 ? "election" : "elections"}`}
            kind="organization"
            warning={warnAboutOrganization(organization)}
            isSaving={isSaving}
            onRename={(newName) =>
              reloadAfter(renameOrganization(organizationId, newName))
            }
            onDelete={() =>
              void reloadAfter(
                deleteOrganization(organizationId, organization.name),
              )
            }
          />
        );
      })}
    </ManagedList>
  );
}
