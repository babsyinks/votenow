import type {
  BallotContestant,
  ElectionSettings,
} from "features/election-manager-dashboard/types/election.type";

import { useChangeRequest } from "./useChangeRequest";

const ORGANIZATION_URL = "/api/v1/organization/organization";
const ELECTION_URL = "/api/v1/election";

/**
 * Renames organizations and elections, saves elections' settings, and deletes organizations,
 * elections and contestants. Each action resolves to whether it was done, and a toast says so. Only
 * `renameError` says why a name was not changed, for the dialog that asks for the name.
 */
export const useManagementActions = () => {
  const renaming = useChangeRequest();
  const settingsChange = useChangeRequest("The settings were not changed");
  const deletion = useChangeRequest("Nothing was deleted");

  const rename = async (
    url: string,
    data: { name: string; electionId?: string },
  ) =>
    Boolean(
      await renaming.send(
        { params: { method: "PATCH", url, data } },
        `Renamed to ${data.name}`,
      ),
    );

  const saveElectionSettings = async (
    electionId: string,
    settings: Partial<ElectionSettings>,
  ) =>
    Boolean(
      await settingsChange.send(
        {
          params: {
            method: "PATCH",
            url: `${ELECTION_URL}/settings`,
            data: { electionId, ...settings },
          },
        },
        "Settings saved",
      ),
    );

  const remove = async (
    url: string,
    name: string,
    data?: { electionId: string },
  ) =>
    Boolean(
      await deletion.send(
        { params: { method: "DELETE", url, data } },
        `${name} was deleted`,
      ),
    );

  return {
    isSaving: renaming.isSaving || settingsChange.isSaving || deletion.isSaving,
    renameError: renaming.errorMessage,
    renameOrganization: (organizationId: string, name: string) =>
      rename(`${ORGANIZATION_URL}/${organizationId}`, { name }),
    deleteOrganization: (organizationId: string, name: string) =>
      remove(`${ORGANIZATION_URL}/${organizationId}`, name),
    renameElection: (electionId: string, name: string) =>
      rename(`${ELECTION_URL}/`, { electionId, name }),
    saveElectionSettings,
    deleteElection: (electionId: string, name: string) =>
      remove(`${ELECTION_URL}/delete`, name, { electionId }),
    deleteContestant: (
      electionId: string,
      { contestant_id, firstname, surname }: BallotContestant,
    ) =>
      remove(
        `${ELECTION_URL}/contestants/${contestant_id}`,
        `${firstname} ${surname}`,
        { electionId },
      ),
  };
};
