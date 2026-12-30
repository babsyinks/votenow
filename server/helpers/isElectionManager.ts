import { UserOrganization } from "../models";

/** Checks if a user is an election manager in an organization. Admins don't have to be one. */
export const isElectionManager = async (
  userId: string,
  organizationId: string,
): Promise<boolean> => {
  const membership = await UserOrganization.findOne({
    where: {
      user_id: userId,
      organization_id: organizationId,
      role: "election-manager",
    },
  });
  return Boolean(membership);
};
