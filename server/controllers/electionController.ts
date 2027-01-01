import { Request, Response, NextFunction } from "express";

import { getAuthorizedElectionId, requireText } from "../helpers/requestData";
import { sanitizeRichText } from "../helpers/sanitizeRichText";
import type { UserAttributesWithRoles } from "../models/user";
import { electionManagementService, electionService } from "../services";
import generateCustomError from "../utils/generateCustomError";

// Extend Express Request to include `user` (since you access req.user)
export interface AuthenticatedRequest extends Request {
  user: UserAttributesWithRoles;
}

/**
 * Handles uploading and creating a new contestant record.
 */
export const addNewContestant = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { surname, firstName, post, manifesto, profile } = req.body;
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
      manifesto: sanitizeRichText(manifesto),
      profile: sanitizeRichText(profile),
      picture: req.file?.path || "",
      election_id: electionId,
    });

    res.status(201).json({ message: "success", contestant: newContestant });
  } catch (error) {
    next(error);
  }
};

/**
 * Fetches the election, as the voter may see it, and the voter's details. People who may not vote
 * in it are refused, and that includes its results.
 */
export const getElectionDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const electionId =
      typeof req.query?.electionId === "string"
        ? req.query.electionId
        : undefined;
    if (!electionId) {
      res.status(400).json({ message: "An election is required" });
      return;
    }

    const { keyVoter } = req;
    if (keyVoter) {
      res.json({
        ...(await electionService.getElectionForVoter(electionId, keyVoter)),
        userId: keyVoter.ballot_id,
        username: keyVoter.name ?? "voter",
        role: "user",
      });
      return;
    }

    const { user } = req as AuthenticatedRequest;
    res.json({
      ...(await electionService.getElectionForVoter(electionId, user)),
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
      signInMethod: election.sign_in_method,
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
 * Renames an election.
 */
export const renameElection = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { name } = req.body as { name?: unknown };
    const election = await electionService.renameElection(
      getAuthorizedElectionId(req),
      requireText(name, "An election name is required"),
    );
    res.json(election);
  } catch (error) {
    next(error);
  }
};

/**
 * Handles casting of votes by a signed-in user, or a person with a Voter ID and Key.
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

    const votes = await electionService.castVote(
      req.keyVoter ?? (req as AuthenticatedRequest).user,
      contestantId,
      electionId,
    );

    res.json(votes);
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
    const electionId = getAuthorizedElectionId(req);
    if (!(await electionManagementService.deleteElection(electionId))) {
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
  renameElection,
  castVote,
  deleteElection,
};
