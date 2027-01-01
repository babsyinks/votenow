export type OrganizationRole = "user" | "election-manager";

export interface ManagedUserOrganization {
  organizationId: string;
  name: string;
  role: OrganizationRole;
}

export interface ManagedUser {
  userId: string;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  plan: string;
  organizations: ManagedUserOrganization[];
}

/** Sets a user's role in an organization, adding them to it if they don't belong to it yet. */
export type SetOrganizationRole = (
  organization: Pick<ManagedUserOrganization, "organizationId" | "name">,
  role: OrganizationRole,
) => Promise<ManagedUser | null>;
