import { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./electionController";
import { APP_SENT_CHANNELS } from "../config/keyChannels";
import {
  describeChannels,
  describeVoter,
  describeVoters,
} from "../helpers/describeVoters";
import { KEY_GROUPS } from "../helpers/keyStatus";
import { getAuthorizedElectionId, requireText } from "../helpers/requestData";
import {
  electionSettingsService,
  keyDeliveryService,
  keySendingService,
  keyVoterEventsService,
} from "../services";
import type { Recipients } from "../services/keyDeliveryService";
import generateCustomError from "../utils/generateCustomError";

/** Reads who should get a key: a group of voters, or one voter. */
const getRecipients = (req: Request): Recipients => {
  const { group: requestedGroup, keyVoterId } = req.body as Record<
    string,
    unknown
  >;
  const group = KEY_GROUPS.find((candidate) => candidate === requestedGroup);
  return group
    ? { group }
    : { keyVoterId: requireText(keyVoterId, "Choose who to give a key to") };
};

/**
 * Sends voters a new key by email, SMS or both. The answer has no keys, and the sending goes on
 * after it.
 */
export const sendKeys = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { channels: requested, onlyTextWithoutEmail } = req.body as Record<
      string,
      unknown
    >;
    const channels = APP_SENT_CHANNELS.filter(
      (channel) => Array.isArray(requested) && requested.includes(channel),
    );
    if (channels.length === 0) generateCustomError("Choose email or SMS", 400);

    const recipients = getRecipients(req);
    const election = await electionSettingsService.getKeyElection(
      getAuthorizedElectionId(req),
      channels,
    );
    const { queued, unreachableCount } = await keyDeliveryService.queueKeys(
      election,
      recipients,
      { channels, onlyTextWithoutEmail: onlyTextWithoutEmail === true },
    );
    if (queued.length > 0) {
      await keyVoterEventsService.record(
        election.election_id,
        (req as AuthenticatedRequest).user.user_id,
        `sent a new key to ${describeVoters(queued)} by ${describeChannels(channels)}`,
      );
      void keySendingService.processQueue();
    }
    res.json({ queuedCount: queued.length, unreachableCount });
  } catch (error) {
    next(error);
  }
};

/**
 * Gives a manager voters' codes for a file, if an admin allows it for this election.
 */
export const downloadKeys = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const recipients = getRecipients(req);
    const election = await electionSettingsService.getKeyElection(
      getAuthorizedElectionId(req),
      ["file"],
    );
    const keys = await keyDeliveryService.handOverKeys(election, recipients);
    if (keys.length === 0) {
      generateCustomError("There is nobody to make a key for", 409);
    }
    await keyVoterEventsService.record(
      election.election_id,
      (req as AuthenticatedRequest).user.user_id,
      `downloaded a new key for ${describeVoters(keys)}`,
    );
    res.json({ keys });
  } catch (error) {
    next(error);
  }
};

/**
 * Gives a manager one voter's codes for a WhatsApp message, if an admin allows it for the election.
 */
export const shareKeyOnWhatsApp = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { keyVoterId } = req.body as { keyVoterId?: unknown };
    const election = await electionSettingsService.getKeyElection(
      getAuthorizedElectionId(req),
      ["whatsapp"],
    );
    const [key] = await keyDeliveryService.handOverKeys(election, {
      keyVoterId: requireText(keyVoterId, "A voter is required"),
    });
    if (!key) {
      return generateCustomError("This voter is already being sent a key", 409);
    }
    await keyVoterEventsService.record(
      election.election_id,
      (req as AuthenticatedRequest).user.user_id,
      `opened a WhatsApp message with a new key for ${describeVoter(key)}`,
    );
    res.json({ phone: key.phone, message: key.message });
  } catch (error) {
    next(error);
  }
};

export default { sendKeys, downloadKeys, shareKeyOnWhatsApp };
