import { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./electionController";
import { KEY_CHANNELS } from "../config/keyChannels";
import { describeChannels } from "../helpers/describeVoters";
import { getAuthorizedElectionId } from "../helpers/requestData";
import { electionSettingsService, keyVoterEventsService } from "../services";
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

/**
 * Chooses if voters sign in with an account or with a Voter ID and Key.
 */
export const setSignInMethod = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { signInMethod } = req.body as { signInMethod?: unknown };
    const electionId = getAuthorizedElectionId(req);
    if (signInMethod !== "email" && signInMethod !== "voter_key") {
      return generateCustomError("Choose how voters sign in", 400);
    }
    await electionSettingsService.setSignInMethod(electionId, signInMethod);
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Chooses the ways managers can give voters their Voter ID and Key in an election.
 */
export const setKeyChannels = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { electionId } = req.params as { electionId: string };
    const { keyChannels: requested } = req.body as { keyChannels?: unknown };
    if (!Array.isArray(requested)) {
      return generateCustomError("Choose the ways to give out keys", 400);
    }
    const keyChannels = KEY_CHANNELS.filter((channel) =>
      requested.includes(channel),
    );
    await electionSettingsService.setKeyChannels(electionId, keyChannels);
    await keyVoterEventsService.record(
      electionId,
      (req as AuthenticatedRequest).user.user_id,
      `set the ways to give out keys to ${describeChannels(keyChannels)}`,
    );
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

export default { updateSettings, setSignInMethod, setKeyChannels };
