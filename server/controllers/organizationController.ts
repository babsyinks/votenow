import { Request, Response, NextFunction } from "express";

import type { Organization } from "../models/organization";
import type { UserAttributesWithRoles } from "../models/user";
import { organizationService, userService } from "../services";
import type { CreateOrganizationParams } from "../services/organizationService";

interface AuthenticatedRequest extends Request {
  user: UserAttributesWithRoles;
}

/**
 * Create a new organization and assign user to given role.
 */
export const createOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, description, userId, role } =
      req.body as CreateOrganizationParams;

    const org = await organizationService.createOrganization({
      name,
      description,
      userId,
      role,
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
    const user = (req as AuthenticatedRequest).user;

    if (user.role !== "admin") {
      res
        .status(403)
        .json({ error: "Only administrators can create organizations" });
      return;
    }
    if (!name?.trim() || !managerEmail?.trim()) {
      res
        .status(400)
        .json({ error: "Organization name and manager email are required" });
      return;
    }

    const manager = await userService.getUserByEmail(managerEmail.trim());
    if (!manager) {
      res.status(404).json({ error: "No user found with that manager email" });
      return;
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
    const user = (req as AuthenticatedRequest).user;
    const name =
      typeof req.query.name === "string" ? req.query.name.trim() : "";
    if (user.role !== "admin") {
      res
        .status(403)
        .json({ error: "Only administrators can search organizations" });
      return;
    }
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
 * Retrieves all organizations for a given tenant.
 */
export const getOrganizations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { user_id } = (req as AuthenticatedRequest).user;
    const organizations =
      await organizationService.getOrganizationsForUser(user_id);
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
 * Updates organization details.
 */
export const updateOrganization = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body as Partial<Organization>;

    const org: Organization | null =
      await organizationService.updateOrganization(id, updates);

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
 * Deletes an organization (and cascades to its elections).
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
