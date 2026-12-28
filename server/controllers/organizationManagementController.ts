import { Request, Response, NextFunction } from "express";

import { organizationManagementService } from "../services";

/**
 * Lists every organization, or those matching all or part of a name.
 */
export const listOrganizations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const name =
      typeof req.query.name === "string" ? req.query.name.trim() : "";
    res.json(await organizationManagementService.listOrganizations(name));
  } catch (error) {
    next(error);
  }
};

export default { listOrganizations };
