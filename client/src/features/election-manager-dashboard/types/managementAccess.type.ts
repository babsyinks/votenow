export interface Manager {
  username: string;
  firstname: string;
  lastname: string;
}

export interface ManagementAccess {
  user: Manager;
  canManageElections: boolean;
  canCreateOrganizations: boolean;
}
