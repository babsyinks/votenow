import { Request, Response, NextFunction } from "express";

import { ASSIGNABLE_PLANS } from "../config/plans";
import { ORGANIZATION_ROLES } from "../models/userOrganization";
import { userManagementService } from "../services";
import generateCustomError from "../utils/generateCustomError";

/**
 * Finds users by all or part of their email.
 */
export const searchUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const email =
      typeof req.query.email === "string" ? req.query.email.trim() : "";
    const users = email
      ? await userManagementService.searchUsersByEmail(email)
      : [];
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

/**
 * Changes a user's plan and returns the updated user.
 */
export const changePlan = async (
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const plan = ASSIGNABLE_PLANS.find((p) => p === req.body.plan);
    if (!plan) {
      generateCustomError(
        `Plan must be one of: ${ASSIGNABLE_PLANS.join(", ")}`,
        400,
      );
    }
    const user = await userManagementService.changePlan(
      req.params.userId,
      plan,
    );
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

/**
 * Sets a user's role in an organization, adding them to it if needed, and returns the updated user.
 */
export const setOrganizationRole = async (
  req: Request<{ userId: string; organizationId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const role = ORGANIZATION_ROLES.find((r) => r === req.body.role);
    if (!role) {
      generateCustomError(
        `Role must be one of: ${ORGANIZATION_ROLES.join(", ")}`,
        400,
      );
    }
    const { userId, organizationId } = req.params;
    const user = await userManagementService.setOrganizationRole(
      userId,
      organizationId,
      role,
    );
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export default { searchUsers, changePlan, setOrganizationRole };
