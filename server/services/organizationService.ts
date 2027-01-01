import { Op, type Transaction } from "sequelize";

import { deletePictures } from "../helpers/deletePictures";
import { failIfTaken } from "../helpers/failIfTaken";
import { sequelize } from "../models";
import type { Contestants } from "../models/contestants";
import type { Election } from "../models/election";
import type { Organization } from "../models/organization";
import type {
  OrganizationRole,
  UserOrganization,
} from "../models/userOrganization";
import type { Votes } from "../models/votes";

export interface CreateOrganizationParams {
  userId: string;
  name: string;
  description?: string;
  role?: OrganizationRole;
}

export interface OrganizationService {
  createOrganization(params: CreateOrganizationParams): Promise<Organization>;
  searchOrganizationsByName(name: string): Promise<Organization[]>;
  getOrganizationsForUser(
    userId: string,
    role?: OrganizationRole,
  ): Promise<Organization[]>;
  getOrganizationById(organizationId: string): Promise<Organization | null>;
  updateOrganization(
    organizationId: string,
    updates: Partial<Pick<Organization, "name" | "description">>,
  ): Promise<Organization | null>;
  deleteOrganization(organizationId: string): Promise<boolean>;
}

const failIfNameTaken = failIfTaken(
  "name",
  "An organization with this name already exists",
);

/**
 * Organization service factory.
 *
 * Injects dependencies for Organization, UserOrganization, Election, Votes, and Contestants models.
 */
export const createOrganizationService = (
  OrganizationModel: typeof Organization,
  UserOrganizationModel: typeof UserOrganization,
  ElectionModel: typeof Election,
  VotesModel: typeof Votes,
  ContestantsModel: typeof Contestants,
): OrganizationService => {
  return {
    /**
     * Create a new organization and assign a user to it with a role.
     */
    async createOrganization({
      userId,
      name,
      description,
      role = "election-manager",
    }: CreateOrganizationParams): Promise<Organization> {
      return sequelize.transaction(async (t: Transaction) => {
        const organization = await OrganizationModel.create(
          { name, description },
          { transaction: t },
        ).catch(failIfNameTaken);

        await UserOrganizationModel.create(
          {
            user_id: userId,
            organization_id: organization.organization_id,
            role,
          },
          { transaction: t },
        );

        return organization.toJSON() as Organization;
      });
    },

    async searchOrganizationsByName(name: string): Promise<Organization[]> {
      const organizations = await OrganizationModel.findAll({
        where: { name: { [Op.iLike]: `%${name}%` } },
        order: [["name", "ASC"]],
      });
      return organizations.map(
        (organization) => organization.toJSON() as Organization,
      );
    },

    /**
     * Get organizations that the user belongs to, or only those where they have the given role.
     */
    async getOrganizationsForUser(
      userId: string,
      role?: OrganizationRole,
    ): Promise<Organization[]> {
      const memberships = await UserOrganizationModel.findAll({
        where: { user_id: userId, ...(role && { role }) },
        attributes: ["organization_id"],
      });
      const organizationIds = memberships.map(
        (membership) => membership.organization_id,
      );

      if (organizationIds.length === 0) return [];

      const organizations = await OrganizationModel.findAll({
        where: { organization_id: { [Op.in]: organizationIds } },
      });
      return organizations.map((org) => org.toJSON() as Organization);
    },

    /**
     * Get organization by ID.
     */
    async getOrganizationById(
      organizationId: string,
    ): Promise<Organization | null> {
      const organization = await OrganizationModel.findByPk(organizationId);
      return organization ? (organization.toJSON() as Organization) : null;
    },

    /**
     * Update organization details.
     */
    async updateOrganization(
      organizationId: string,
      updates: Partial<Pick<Organization, "name" | "description">>,
    ): Promise<Organization | null> {
      const [count] = await OrganizationModel.update(updates, {
        where: { organization_id: organizationId },
      }).catch(failIfNameTaken);

      return count === 0 ? null : this.getOrganizationById(organizationId);
    },

    /**
     * Deletes an organization with its memberships and elections. The database removes the
     * elections' contestants, dates and voter lists with them, but doesn't link votes to elections,
     * so those are deleted here. The contestants' pictures aren't in the database, so they are
     * deleted once the organization is gone. The members keep their accounts.
     */
    async deleteOrganization(organizationId: string): Promise<boolean> {
      let pictures: string[] = [];
      const isDeleted = await sequelize.transaction(async (t: Transaction) => {
        const elections = await ElectionModel.findAll({
          where: { organization_id: organizationId },
          attributes: ["election_id"],
          transaction: t,
        });
        const ofElections = {
          where: {
            election_id: elections.map(({ election_id }) => election_id),
          },
          transaction: t,
        };
        const contestants = await ContestantsModel.findAll({
          ...ofElections,
          attributes: ["picture"],
        });
        pictures = contestants.map(({ picture }) => picture);
        await VotesModel.destroy(ofElections);

        await ElectionModel.destroy({
          where: { organization_id: organizationId },
          transaction: t,
        });

        await UserOrganizationModel.destroy({
          where: { organization_id: organizationId },
          transaction: t,
        });

        const deletedCount = await OrganizationModel.destroy({
          where: { organization_id: organizationId },
          transaction: t,
        });

        return deletedCount > 0;
      });
      void deletePictures(pictures);
      return isDeleted;
    },
  };
};

export default createOrganizationService;
