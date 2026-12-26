import { Op, col, fn, where } from "sequelize";

import { isAdminPlan, type AssignablePlan, type Plan } from "../config/plans";
import type { Organization } from "../models/organization";
import type { User } from "../models/user";
import type {
  OrganizationRole,
  UserOrganization,
} from "../models/userOrganization";
import generateCustomError from "../utils/generateCustomError";

const MAX_SEARCH_RESULTS = 20;

/** The details of a user that admins can see. */
export interface ManagedUser {
  userId: string;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  plan: Plan;
  organizations: {
    organizationId: string;
    name: string;
    role: OrganizationRole;
  }[];
}

interface UserManagementServiceDependencies {
  UserModel: typeof User;
  OrganizationModel: typeof Organization;
  UserOrganizationModel: typeof UserOrganization;
}

type JoinedOrganization = Organization & { UserOrganization: UserOrganization };

const toManagedUser = (user: User): ManagedUser => {
  const organizations = user.get("Organizations") as JoinedOrganization[];
  return {
    userId: user.user_id,
    username: user.username,
    firstname: user.firstname,
    lastname: user.lastname,
    email: user.email,
    plan: user.plan,
    organizations: organizations
      .map((organization) => ({
        organizationId: organization.organization_id,
        name: organization.name,
        role: organization.UserOrganization.role,
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
};

export const createUserManagementService = ({
  UserModel,
  OrganizationModel,
  UserOrganizationModel,
}: UserManagementServiceDependencies) => {
  const includeOrganizations = {
    model: OrganizationModel,
    attributes: ["organization_id", "name"],
    through: { attributes: ["role"] },
  };

  const getManagedUser = async (userId: string): Promise<ManagedUser> => {
    const user = await UserModel.findByPk(userId, {
      include: [includeOrganizations],
    });
    return user
      ? toManagedUser(user)
      : generateCustomError("User not found", 404);
  };

  return {
    /**
     * Finds users whose email contains the given text, ignoring case.
     */
    async searchUsersByEmail(email: string): Promise<ManagedUser[]> {
      const users = await UserModel.findAll({
        where: where(fn("LOWER", col("User.email")), {
          [Op.like]: `%${email.toLowerCase()}%`,
        }),
        include: [includeOrganizations],
        order: [["email", "ASC"]],
        limit: MAX_SEARCH_RESULTS,
      });
      return users.map(toManagedUser);
    },

    /**
     * Moves a user to another plan. Admins are left alone so that none can be locked out.
     */
    async changePlan(
      userId: string,
      plan: AssignablePlan,
    ): Promise<ManagedUser> {
      const user = await getManagedUser(userId);
      if (isAdminPlan(user.plan)) {
        generateCustomError("An admin's plan can't be changed", 403);
      }
      await UserModel.update({ plan }, { where: { user_id: userId } });
      return { ...user, plan };
    },

    /**
     * Gives a user a role in an organization, adding them to it if they don't belong to it yet.
     */
    async setOrganizationRole(
      userId: string,
      organizationId: string,
      role: OrganizationRole,
    ): Promise<ManagedUser> {
      const [user, organization] = await Promise.all([
        UserModel.findByPk(userId),
        OrganizationModel.findByPk(organizationId),
      ]);
      if (!user) generateCustomError("User not found", 404);
      if (!organization) generateCustomError("Organization not found", 404);

      const [membership] = await UserOrganizationModel.findOrCreate({
        where: { user_id: userId, organization_id: organizationId },
        defaults: { user_id: userId, organization_id: organizationId, role },
      });
      if (membership.role !== role) await membership.update({ role });

      return getManagedUser(userId);
    },
  };
};

export type UserManagementService = ReturnType<
  typeof createUserManagementService
>;
export default createUserManagementService;
