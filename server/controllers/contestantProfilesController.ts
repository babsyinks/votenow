import { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./electionController";
import type { ElectionVoter } from "../helpers/electionVoter";
import { requireText } from "../helpers/requestData";
import { contestantProfilesService } from "../services";
import type { ContestantText } from "../services/contestantProfilesService";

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
 * Makes a handler that fetches one of the texts about a contestant. People who may not vote in
 * their election are refused.
 */
const createTextHandler =
  (text: ContestantText) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const html = await contestantProfilesService.getTextForVoter(
        text,
        getElectionId(req),
        req.params.contestantId as string,
        getVoter(req),
      );
      res.json({ [text]: html });
    } catch (error) {
      next(error);
    }
  };

export const getProfile = createTextHandler("profile");
export const getManifesto = createTextHandler("manifesto");

export default { getContestants, getProfile, getManifesto };
