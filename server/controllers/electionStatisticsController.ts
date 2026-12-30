import { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./electionController";
import { requireText } from "../helpers/requestData";
import { electionStatisticsService } from "../services";

/**
 * Fetches an election's results, how many people could vote, and when votes came in. People who
 * may not vote in it are refused.
 */
export const getElectionStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const statistics = await electionStatisticsService.getStatisticsForVoter(
      requireText(req.query.electionId, "An election is required"),
      req.keyVoter ?? (req as AuthenticatedRequest).user,
    );
    res.json(statistics);
  } catch (error) {
    next(error);
  }
};

export default { getElectionStatistics };
