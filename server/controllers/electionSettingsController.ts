import { Request, Response, NextFunction } from "express";

import { getAuthorizedElectionId } from "../helpers/requestData";
import { electionSettingsService } from "../services";
import generateCustomError from "../utils/generateCustomError";

/**
 * Saves an election's settings.
 */
export const updateSettings = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { showLiveResults } = req.body as { showLiveResults?: unknown };
    const electionId = getAuthorizedElectionId(req);
    if (typeof showLiveResults !== "boolean") {
      return generateCustomError(
        "Choose whether to show live vote results",
        400,
      );
    }
    await electionSettingsService.updateSettings(electionId, {
      showLiveResults,
    });
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

export default { updateSettings };
