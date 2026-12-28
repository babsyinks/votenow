import type { ElectionResponse } from "features/election-manager-dashboard/helpers/toElections";

export interface SetupOrganization {
  organization_id: string;
  name: string;
}

/** An election that contestants can be added to. */
export type SetupElection = Pick<
  ElectionResponse,
  "election_id" | "name" | "status" | "ballot" | "positions"
>;

export interface NewOrganization {
  name: string;
  description: string;
  managerEmail: string;
}
