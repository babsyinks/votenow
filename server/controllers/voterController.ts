import { Request, Response, NextFunction } from "express";

import { readVoterFile } from "../helpers/readVoterFile";
import { electionVotersService } from "../services";
import generateCustomError from "../utils/generateCustomError";

/** Returns the election that checkAuthorizationStatus allowed the user to manage. */
const getAuthorizedElectionId = (req: Request): string =>
  req.electionId ?? generateCustomError("An election is required", 400);

/**
 * Lists the emails of the people who may vote in an election.
 */
export const getVoters = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const emails = await electionVotersService.getVoters(
      getAuthorizedElectionId(req),
    );
    res.json({ emails });
  } catch (error) {
    next(error);
  }
};

/**
 * Adds people to an election's voter list. Once a list has anyone on it, only they can vote.
 */
export const permitVoters = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { emails } = req.body as { emails?: unknown };
    const isEmailList =
      Array.isArray(emails) &&
      emails.length > 0 &&
      emails.every((email): email is string => typeof email === "string");
    if (!isEmailList) {
      generateCustomError("At least one voter email is required", 400);
    }

    const saved = await electionVotersService.addVoters(
      getAuthorizedElectionId(req),
      emails as string[],
    );
    res.json(saved);
  } catch (error) {
    next(error);
  }
};

/**
 * Adds the people in an uploaded Excel or CSV file to an election's voter list.
 */
export const importVoters = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const electionId = getAuthorizedElectionId(req);
    if (!req.file) {
      return generateCustomError("No voter file uploaded", 400);
    }

    const { emails, skippedCount } = await readVoterFile(req.file);
    if (emails.length === 0) {
      generateCustomError("No email addresses were found in this file", 400);
    }

    const saved = await electionVotersService.addVoters(electionId, emails);
    res.json({ ...saved, skippedCount });
  } catch (error) {
    next(error);
  }
};

/**
 * Takes a person off an election's voter list. Any votes they already cast still count.
 */
export const removeVoter = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email } = req.body as { email?: unknown };
    if (typeof email !== "string" || !email.trim()) {
      return generateCustomError("A voter email is required", 400);
    }

    await electionVotersService.removeVoter(
      getAuthorizedElectionId(req),
      email,
    );
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

export default { getVoters, permitVoters, importVoters, removeVoter };
