import { Request, Response, NextFunction } from "express";

import type { UserAttributesWithRoles } from "../models/user";
import { electionManagementService, electionService } from "../services";
import generateCustomError from "../utils/generateCustomError";

// Extend Express Request to include `user` (since you access req.user)
export interface AuthenticatedRequest extends Request {
  user: UserAttributesWithRoles;
}

const isListOfNames = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.every((name) => typeof name === "string" && name.trim() !== "");

/**
 * Handles uploading and creating a new contestant record.
 */
export const addNewContestant = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { surname, firstName, post, manifesto } = req.body;
    // Not the form's own election id: it is read after the check, so it could name any election.
    const { electionId } = req;

    if (!electionId) {
      generateCustomError(
        "An election is required to create a contestant",
        400,
      );
      return;
    }

    const newContestant = await electionService.createContestant({
      surname,
      firstname: firstName,
      position: post,
      manifesto,
      picture: req.file?.path || "",
      election_id: electionId,
    });

    res.status(201).json({ message: "success", contestant: newContestant });
  } catch (error) {
    next(error);
  }
};

/**
 * Fetches election summary and user details.
 */
export const getElectionDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = (req as AuthenticatedRequest).user;
    const electionId =
      typeof req.query?.electionId === "string"
        ? req.query.electionId
        : undefined;
    if (!electionId) {
      res.status(400).json({ message: "An election is required" });
      return;
    }

    const summary = await electionService.getElectionSummary(electionId);

    res.json({
      electionData: summary,
      userId: user.user_id,
      username: user.username,
      role: user.role,
    });
  } catch (error) {
    next(error);
  }
};

export const getElectionByShortLink = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const shortLink = req.params.shortLink as string;
    if (!/^[A-Za-z0-9_-]{8}$/.test(shortLink)) {
      res.status(404).json({ message: "Election not found" });
      return;
    }

    const election = await electionService.findElectionByShortLink(shortLink);
    if (!election) {
      res.status(404).json({ message: "Election not found" });
      return;
    }

    res.json({
      election_id: election.election_id,
      name: election.name,
    });
  } catch (error) {
    next(error);
  }
};

export const createElection = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const {
      organizationId,
      name,
      mode = "demo",
    } = req.body as {
      organizationId?: string;
      name?: string;
      mode?: "demo" | "live";
    };

    if (!organizationId || !name?.trim()) {
      generateCustomError("Organization and election name are required", 400);
      return;
    }

    const election = await electionService.createElection({
      organization_id: organizationId,
      name: name.trim(),
      mode,
    });
    res.status(201).json(election);
  } catch (error) {
    next(error);
  }
};

export const getElections = async (
  req: Request<{ organizationId: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const elections = await electionService.getElectionsByOrganization(
      req.params.organizationId,
    );
    res.status(200).json(elections);
  } catch (error) {
    next(error);
  }
};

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
    if (!req.electionId) {
      return generateCustomError("An election is required", 400);
    }
    if (!isListOfNames(positions)) {
      return generateCustomError("A list of position names is required", 400);
    }
    await electionService.setPositionOrder(req.electionId, positions);
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles casting of votes by the signed-in user.
 */
export const castVote = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { contestantId, electionId } = req.body;

    if (!contestantId || !electionId) {
      res.status(400).json({ message: "malformed request" });
      return;
    }

    const { positionVotes, contestantVotes } = await electionService.castVote(
      (req as AuthenticatedRequest).user,
      contestantId,
      electionId,
    );

    res.json({ positionVotes, contestantVotes });
  } catch (error) {
    next(error);
  }
};

/**
 * Deletes the election named in the request, with its votes. This can't be undone.
 */
export const deleteElection = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // Without an election there must be nothing to delete, rather than everything.
    if (!req.electionId) {
      return generateCustomError("An election is required", 400);
    }
    if (!(await electionManagementService.deleteElection(req.electionId))) {
      generateCustomError("Election not found", 404);
    }
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

export default {
  addNewContestant,
  getElectionDetails,
  createElection,
  getElections,
  setPositionOrder,
  castVote,
  deleteElection,
};
