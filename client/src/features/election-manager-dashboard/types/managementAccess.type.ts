import type { Profile } from "features/user/types/profileTypes";

export type Manager = Profile;

export interface ManagementAccess {
  user: Manager;
  canManageElections: boolean;
  canCreateOrganizations: boolean;
}
