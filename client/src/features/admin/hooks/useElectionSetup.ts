import { useAxios } from "hooks/useAxios";
import { useState } from "react";
import { toast } from "sonner";

import type {
  NewOrganization,
  SetupElection,
  SetupOrganization,
} from "../types/electionSetupTypes";

/** Contestants can only be added before an election starts or after it ends. */
const acceptsContestants = ({ status }: SetupElection) =>
  status === "inActive" || status === "active_election_ended";

/** Finds or creates the organization and the election that contestants are added to. */
export const useElectionSetup = () => {
  const [organization, setOrganization] = useState<SetupOrganization | null>(
    null,
  );
  const [elections, setElections] = useState<SetupElection[] | null>(null);
  const [election, setElection] = useState<SetupElection | null>(null);
  const organizationSearch = useAxios<SetupOrganization[]>();
  const organizationCreation = useAxios<SetupOrganization>();
  const electionList = useAxios<SetupElection[]>();
  const electionCreation = useAxios<SetupElection>();

  const pickOrganization = (picked: SetupOrganization | null) => {
    setOrganization(picked);
    setElections(null);
    setElection(null);
  };

  const searchOrganizations = (name: string) => {
    pickOrganization(null);
    void organizationSearch.triggerRequest({
      params: {
        method: "GET",
        url: "/api/v1/organization/search",
        params: { name },
      },
    });
  };

  const selectOrganization = async (selected: SetupOrganization) => {
    pickOrganization(selected);
    electionList.clearError();
    const found = await electionList.triggerRequest({
      params: {
        method: "GET",
        url: `/api/v1/election/organization/${selected.organization_id}`,
      },
    });
    if (found) setElections(found.filter(acceptsContestants));
  };

  /** Creates and selects an organization. Resolves to whether it was created. */
  const createOrganization = async (data: NewOrganization) => {
    const created = await organizationCreation.triggerRequest({
      params: { method: "POST", url: "/api/v1/organization/admin", data },
    });
    if (!created) return false;
    toast.success("Organization created and election manager assigned.");
    void selectOrganization(created);
    return true;
  };

  /** Creates and selects an election. Resolves to whether it was created. */
  const createElection = async (name: string) => {
    const created = await electionCreation.triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/election/",
        data: {
          organizationId: organization?.organization_id,
          name,
          mode: "demo",
        },
      },
    });
    if (!created) return false;
    const added: SetupElection = { ...created, status: "inActive", ballot: [] };
    setElections((current) => [...(current ?? []), added]);
    setElection(added);
    toast.success("Election created successfully.");
    return true;
  };

  return {
    /** The organizations found, or null before the first search. */
    organizations: organizationSearch.response,
    organization,
    /** The organization's elections that accept contestants, or null until they have loaded. */
    elections,
    election,
    searchError: organizationSearch.error,
    organizationError: organizationCreation.error,
    electionsError: electionList.error,
    electionError: electionCreation.error,
    searchOrganizations,
    selectOrganization,
    createOrganization,
    selectElection: setElection,
    createElection,
  };
};

export type ElectionSetup = ReturnType<typeof useElectionSetup>;
