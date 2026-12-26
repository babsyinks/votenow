import { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./electionController";
import { dashboardService } from "../services";

/**
 * Returns the signed-in user's details, whether they can manage elections, and their elections.
 */
export const getDashboard = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { user } = req as AuthenticatedRequest;
    const { username, firstname, lastname, email, role } = user;
    const overview = await dashboardService.getDashboardForUser(user);

    res.status(200).json({
      user: { username, firstname, lastname, email, role },
      ...overview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Returns the signed-in user's name, and whether they can open the election manager dashboard and
 * create organizations there.
 */
export const getManagementAccess = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { user } = req as AuthenticatedRequest;
    const { username, firstname, lastname } = user;
    const access = await dashboardService.getManagementAccess(user);

    res
      .status(200)
      .json({ user: { username, firstname, lastname }, ...access });
  } catch (error) {
    next(error);
  }
};

export default { getDashboard, getManagementAccess };
