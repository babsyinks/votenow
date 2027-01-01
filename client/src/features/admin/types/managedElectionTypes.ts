import type { ElectionResponse } from "features/election-manager-dashboard/helpers/toElections";
import type {
  ElectionSettings,
  SignInMethod,
} from "features/election-manager-dashboard/types/election.type";
import type { KeyChannel } from "features/election-manager-dashboard/types/keyVoter.type";

/** An election as admins see it when they look for one. */
export interface ManagedElection extends ElectionSettings {
  electionId: string;
  name: string;
  organizationName: string;
  status: ElectionResponse["status"];
  signInMethod: SignInMethod;
  /** The ways managers can give voters their Voter ID and Key. */
  keyChannels: KeyChannel[];
}

export interface ManagedElectionList {
  elections: ManagedElection[];
  /** How many elections match, including any beyond those listed. */
  total: number;
}
