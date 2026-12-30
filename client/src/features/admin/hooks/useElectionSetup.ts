import { useAxios } from "hooks/useAxios";
import { useState } from "react";
import { toast } from "sonner";

import type {
  NewOrganization,
  SetupElection,
  SetupOrganization,
} from "../types/electionSetupTypes";

/** Nothing about an election can be set up while people are voting in it. */
const isOpenForSetup = ({ status }: SetupElection) =>
  status !== "active_election_live";

/** Finds or creates the organization and the election that contestants are added to. */
export const useElectionSetup = () => {
  const [organization, setOrganization] = useState<SetupOrganization | null>(
    null,
  );
  const [elections, setElections] = useState<SetupElection[] | null>(null);
  const [electionId, setElectionId] = useState<string>();
  const organizationSearch = useAxios<SetupOrganization[]>();
  const organizationCreation = useAxios<SetupOrganization>();
  const electionList = useAxios<SetupElection[]>();
  const electionCreation = useAxios<SetupElection>();
  const election =
    elections?.find(({ election_id }) => election_id === electionId) ?? null;

  const pickOrganization = (picked: SetupOrganization | null) => {
    setOrganization(picked);
    setElections(null);
    setElectionId(undefined);
  };

  const searchOrganizations = async (name: string) => {
    pickOrganization(null);
    await organizationSearch.triggerRequest({
      params: {
        method: "GET",
        url: "/api/v1/organization/search",
        params: { name },
      },
    });
  };

  const loadElections = async ({ organization_id }: SetupOrganization) => {
    const found = await electionList.triggerRequest({
      params: {
        method: "GET",
        url: `/api/v1/election/organization/${organization_id}`,
      },
    });
    if (found) setElections(found.filter(isOpenForSetup));
  };

  const selectOrganization = async (selected: SetupOrganization) => {
    pickOrganization(selected);
    electionList.clearError();
    await loadElections(selected);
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
    const added: SetupElection = {
      ...created,
      status: "inActive",
      ballot: [],
      positions: [],
    };
    setElections((current) => [...(current ?? []), added]);
    setElectionId(added.election_id);
    toast.success("Election created successfully.");
    return true;
  };

  return {
    /** The organizations found, or null before the first search. */
    organizations: organizationSearch.response,
    organization,
    /** The organization's elections that aren't live, or null until they have loaded. */
    elections,
    election,
    searchError: organizationSearch.error,
    organizationError: organizationCreation.error,
    electionsError: electionList.error,
    electionError: electionCreation.error,
    searchOrganizations,
    selectOrganization,
    createOrganization,
    selectElection: ({ election_id }: SetupElection) =>
      setElectionId(election_id),
    createElection,
    /** Loads the elections again after something in the chosen one was changed. */
    reloadElections: () => {
      if (organization) void loadElections(organization);
    },
  };
};

export type ElectionSetup = ReturnType<typeof useElectionSetup>;
