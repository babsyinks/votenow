import type { ElectionResponse } from "features/election-manager-dashboard/helpers/toElections";
import type { ElectionSettings } from "features/election-manager-dashboard/types/election.type";

/** An election as admins see it when they look for one. */
export interface ManagedElection extends ElectionSettings {
  electionId: string;
  name: string;
  organizationName: string;
  status: ElectionResponse["status"];
}

export interface ManagedElectionList {
  elections: ManagedElection[];
  /** How many elections match, including any beyond those listed. */
  total: number;
}
