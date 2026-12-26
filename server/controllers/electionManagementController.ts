import { Request, Response, NextFunction } from "express";

import { electionManagementService } from "../services";

/**
 * Lists every organization's elections, or those matching all or part of a name.
 */
export const listElections = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const name =
      typeof req.query.name === "string" ? req.query.name.trim() : "";
    res.json(await electionManagementService.listElections(name));
  } catch (error) {
    next(error);
  }
};

/**
 * Deletes every election there is, with its votes. This can't be undone.
 */
export const deleteAllElections = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const deletedCount = await electionManagementService.deleteAllElections();
    res.json({ deletedCount });
  } catch (error) {
    next(error);
  }
};

export default { listElections, deleteAllElections };
