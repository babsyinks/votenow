import { warnAboutOrganization } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";

import AddSmsCredits from "./AddSmsCredits";
import { useManagedList } from "../../hooks/useManagedList";
import type {
  ManagedOrganization,
  ManagedOrganizationList,
} from "../../types/managedOrganizationTypes";
import ManagedList from "../managed/ManagedList";
import ManagedRow from "../managed/ManagedRow";

const ORGANIZATIONS_URL = "/api/v1/admin/organizations";

const describe = ({ electionCount, smsCredits }: ManagedOrganization) =>
  `${electionCount} ${electionCount === 1 ? "election" : "elections"}, ` +
  `${smsCredits.toLocaleString()} SMS ${smsCredits === 1 ? "credit" : "credits"}`;

/** Lists organizations to pick from or search, tops up SMS credits, and renames or deletes them. */
export default function ManagedOrganizations() {
  const { list, error, name, isSearching, search, reloadAfter } =
    useManagedList<ManagedOrganizationList>(ORGANIZATIONS_URL);
  const { isSaving, renameError, renameOrganization, deleteOrganization } =
    useManagementActions();
  const topUp = useChangeRequest();

  const addSmsCredits = async (organizationId: string, amount: number) =>
    Boolean(
      await topUp.send(
        {
          params: {
            method: "POST",
            url: `${ORGANIZATIONS_URL}/${organizationId}/sms-credits`,
            data: { amount },
          },
        },
        "SMS credits saved",
      ),
    );

  return (
    <ManagedList
      items="organizations"
      searchLabel="Organization name"
      name={name}
      total={list?.total}
      errorMessage={error?.message}
      isSearching={isSearching}
      onSearch={search}
    >
      {list?.organizations.map((organization) => {
        const { organizationId } = organization;
        return (
          <ManagedRow
            key={organizationId}
            name={organization.name}
            details={describe(organization)}
            kind="organization"
            warning={warnAboutOrganization(organization)}
            isSaving={isSaving || topUp.isSaving}
            onRename={(newName) =>
              reloadAfter(renameOrganization(organizationId, newName))
            }
            renameError={renameError}
            onDelete={() =>
              reloadAfter(deleteOrganization(organizationId, organization.name))
            }
          >
            <AddSmsCredits
              organization={organization}
              isSaving={topUp.isSaving}
              onAdd={(amount) =>
                reloadAfter(addSmsCredits(organizationId, amount))
              }
              addError={topUp.errorMessage}
            />
          </ManagedRow>
        );
      })}
    </ManagedList>
  );
}
