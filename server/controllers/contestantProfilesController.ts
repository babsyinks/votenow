import { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./electionController";
import type { ElectionVoter } from "../helpers/electionVoter";
import { requireText } from "../helpers/requestData";
import { contestantProfilesService } from "../services";

const getVoter = (req: Request): ElectionVoter =>
  req.keyVoter ?? (req as AuthenticatedRequest).user;

const getElectionId = (req: Request): string =>
  requireText(req.query.electionId, "An election is required");

/**
 * Fetches an election's contestants by position, with its schedule. People who may not vote in it
 * are refused.
 */
export const getContestants = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const contestants = await contestantProfilesService.getContestantsForVoter(
      getElectionId(req),
      getVoter(req),
    );
    res.json(contestants);
  } catch (error) {
    next(error);
  }
};

/**
 * Fetches a contestant's profile. People who may not vote in their election are refused.
 */
export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const profile = await contestantProfilesService.getProfileForVoter(
      getElectionId(req),
      req.params.contestantId as string,
      getVoter(req),
    );
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

export default { getContestants, getProfile };
