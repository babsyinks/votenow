import { Request, Response, NextFunction } from "express";

import { requireText } from "../helpers/requestData";
import type { Organization } from "../models/organization";
import type { UserAttributesWithRoles } from "../models/user";
import { ORGANIZATION_ROLES } from "../models/userOrganization";
import { organizationService, userService } from "../services";
import type { CreateOrganizationParams } from "../services/organizationService";
import generateCustomError from "../utils/generateCustomError";

interface AuthenticatedRequest extends Request {
  user: UserAttributesWithRoles;
}

/**
 * Create a new organization managed by the signed-in user.
 */
export const createOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, description } = req.body as Pick<
      CreateOrganizationParams,
      "name" | "description"
    >;
    const { user_id } = (req as AuthenticatedRequest).user;

    const org = await organizationService.createOrganization({
      name,
      description,
      userId: user_id,
      role: "election-manager",
    });

    res.status(201).json(org);
  } catch (error) {
    next(error);
  }
};

export const createAdminOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, description, managerEmail } = req.body as {
      name?: string;
      description?: string;
      managerEmail?: string;
    };

    if (!name?.trim() || !managerEmail?.trim()) {
      generateCustomError(
        "Organization name and manager email are required",
        400,
      );
    }

    const manager = await userService.getUserByEmail(managerEmail.trim());
    if (!manager) {
      generateCustomError("No user found with that manager email", 404);
    }

    const organization = await organizationService.createOrganization({
      name: name.trim(),
      description: description?.trim(),
      userId: manager.user_id,
      role: "election-manager",
    });
    res.status(201).json(organization);
  } catch (error) {
    next(error);
  }
};

export const searchOrganizations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const name =
      typeof req.query.name === "string" ? req.query.name.trim() : "";
    if (!name) {
      res.status(200).json([]);
      return;
    }

    const organizations =
      await organizationService.searchOrganizationsByName(name);
    res.status(200).json(organizations);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieves the signed-in user's organizations. The optional role query parameter keeps only those
 * where they have that role.
 */
export const getOrganizations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { user_id } = (req as AuthenticatedRequest).user;
    const role = ORGANIZATION_ROLES.find((r) => r === req.query.role);
    const organizations = await organizationService.getOrganizationsForUser(
      user_id,
      role,
    );
    res.status(200).json(organizations);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieves an organization by its ID.
 */
export const getOrganization = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const org: Organization | null =
      await organizationService.getOrganizationById(id);

    if (!org) {
      res.status(404).json({ error: "Organization not found" });
      return;
    }

    res.status(200).json(org);
  } catch (error) {
    next(error);
  }
};

/**
 * Updates an organization's name and description. Any other field sent is ignored.
 */
export const updateOrganization = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description } = req.body as Partial<Organization>;

    const org: Organization | null =
      await organizationService.updateOrganization(id, {
        name:
          name === undefined
            ? undefined
            : requireText(name, "An organization name is required"),
        description,
      });

    if (!org) {
      res.status(404).json({ error: "Organization not found" });
      return;
    }

    res.status(200).json(org);
  } catch (error) {
    next(error);
  }
};

/**
 * Deletes an organization with its elections and everything in them. This can't be undone.
 */
export const deleteOrganization = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const deleted: boolean = await organizationService.deleteOrganization(id);

    if (!deleted) {
      res.status(404).json({ error: "Organization not found" });
      return;
    }

    res.status(200).json({ message: "Organization deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export default {
  createOrganization,
  createAdminOrganization,
  searchOrganizations,
  getOrganizations,
  getOrganization,
  updateOrganization,
  deleteOrganization,
};
