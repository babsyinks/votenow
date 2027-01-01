import { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./electionController";
import { isSmsAvailable } from "../config/smsProvider";
import { describeVoter } from "../helpers/describeVoters";
import { readKeyVoterFile } from "../helpers/readKeyVoterFile";
import { getAuthorizedElectionId, requireText } from "../helpers/requestData";
import { buildMessagePreview } from "../helpers/voterMessage";
import {
  electionSettingsService,
  keyVoterEventsService,
  keyVotersService,
  smsCreditsService,
} from "../services";
import generateCustomError from "../utils/generateCustomError";

const toText = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

/**
 * Lists an election's Voter ID and Key voters, together with the ways they can be given a key.
 */
export const getKeyVoters = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const election = await electionSettingsService.getKeyElection(
      getAuthorizedElectionId(req),
    );
    const [voters, smsCredits] = await Promise.all([
      keyVotersService.listVoters(election.election_id),
      smsCreditsService.getAvailableCredits(election.organization_id),
    ]);
    res.json({
      voters,
      preview: buildMessagePreview(election.name, election.short_link ?? ""),
      keyChannels: election.key_channels,
      smsCredits,
      isSmsAvailable: isSmsAvailable(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Adds one voter to an election's list.
 */
export const addKeyVoter = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name, phone, email } = req.body as Record<string, unknown>;
    const { election_id, key_channels } =
      await electionSettingsService.getKeyElection(
        getAuthorizedElectionId(req),
      );
    const { added, skipped } = await keyVotersService.addVoters(
      election_id,
      [
        {
          row: 1,
          name: toText(name),
          phone: toText(phone),
          email: toText(email),
        },
      ],
      { allowNameOnly: key_channels.includes("file") },
    );
    if (skipped.length > 0) generateCustomError(skipped[0].reason, 400);

    await keyVoterEventsService.record(
      election_id,
      (req as AuthenticatedRequest).user.user_id,
      `added ${describeVoter(added[0])}`,
    );
    res.json({ addedCount: 1 });
  } catch (error) {
    next(error);
  }
};

/**
 * Adds the voters in an uploaded Excel or CSV file to an election's list.
 */
export const importKeyVoters = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { election_id, key_channels } =
      await electionSettingsService.getKeyElection(
        getAuthorizedElectionId(req),
      );
    if (!req.file) {
      return generateCustomError("No voter file uploaded", 400);
    }

    const { added, skipped } = await keyVotersService.addVoters(
      election_id,
      await readKeyVoterFile(req.file),
      { allowNameOnly: key_channels.includes("file") },
    );
    if (added.length > 0) {
      await keyVoterEventsService.record(
        election_id,
        (req as AuthenticatedRequest).user.user_id,
        `imported ${added.length} voters from ${req.file.originalname}`,
      );
    }
    res.json({ addedCount: added.length, skipped });
  } catch (error) {
    next(error);
  }
};

/**
 * Takes a voter off an election's list, unless they have voted.
 */
export const removeKeyVoter = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { keyVoterId } = req.body as { keyVoterId?: unknown };
    const electionId = getAuthorizedElectionId(req);
    const removed = await keyVotersService.removeVoter(
      electionId,
      requireText(keyVoterId, "A voter is required"),
    );
    await keyVoterEventsService.record(
      electionId,
      (req as AuthenticatedRequest).user.user_id,
      `removed ${describeVoter(removed)}`,
    );
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Lists what managers and admins did to an election's voters and keys.
 */
export const getHistory = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const history = await keyVoterEventsService.getHistory(
      getAuthorizedElectionId(req),
    );
    res.json({ history });
  } catch (error) {
    next(error);
  }
};

export default {
  getKeyVoters,
  addKeyVoter,
  importKeyVoters,
  removeKeyVoter,
  getHistory,
};
