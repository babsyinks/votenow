import { Request, Response, NextFunction } from "express";

import { getAuthorizedElectionId, requireText } from "../helpers/requestData";
import { sanitizeRichText } from "../helpers/sanitizeRichText";
import { ballotService } from "../services";
import generateCustomError from "../utils/generateCustomError";

const isListOfNames = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.every((name) => typeof name === "string" && name.trim() !== "");

/**
 * Saves the order in which voters see an election's positions.
 */
export const setPositionOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { positions } = req.body as { positions?: unknown };
    const electionId = getAuthorizedElectionId(req);
    if (!isListOfNames(positions)) {
      return generateCustomError("A list of position names is required", 400);
    }
    await ballotService.setPositionOrder(electionId, positions);
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Renames a position, for its contestants too.
 */
export const renamePosition = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { position, name } = req.body as Record<string, unknown>;
    await ballotService.renamePosition(
      getAuthorizedElectionId(req),
      requireText(position, "A position is required"),
      requireText(name, "A new name for the position is required"),
    );
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Deletes a position that has no contestants.
 */
export const deletePosition = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { position } = req.body as Record<string, unknown>;
    await ballotService.deletePosition(
      getAuthorizedElectionId(req),
      requireText(position, "A position is required"),
    );
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Edits a contestant. They keep their picture unless a new one is uploaded.
 */
export const updateContestant = async (
  req: Request<{ contestantId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { surname, firstName, post, manifesto, profile } = req.body as Record<
      string,
      unknown
    >;
    await ballotService.updateContestant(
      getAuthorizedElectionId(req as Request),
      req.params.contestantId,
      {
        surname: requireText(surname, "A surname is required"),
        firstname: requireText(firstName, "A first name is required"),
        position: requireText(post, "A position is required"),
        manifesto: sanitizeRichText(manifesto),
        profile: sanitizeRichText(profile),
        ...(req.file && { picture: req.file.path }),
      },
    );
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Deletes a contestant, with any votes for them. This can't be undone.
 */
export const deleteContestant = async (
  req: Request<{ contestantId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await ballotService.deleteContestant(
      getAuthorizedElectionId(req as Request),
      req.params.contestantId,
    );
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

export default {
  setPositionOrder,
  renamePosition,
  deletePosition,
  updateContestant,
  deleteContestant,
};
