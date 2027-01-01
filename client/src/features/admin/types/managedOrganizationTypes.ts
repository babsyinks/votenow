/** An organization as admins see it when they look for one. */
export interface ManagedOrganization {
  organizationId: string;
  name: string;
  electionCount: number;
  /** Whether people are voting in one of its elections now. */
  hasLiveElection: boolean;
  /** How many texts it can still send. */
  smsCredits: number;
}

export interface ManagedOrganizationList {
  organizations: ManagedOrganization[];
  /** How many organizations match, including any beyond those listed. */
  total: number;
}
