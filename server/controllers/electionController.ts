import { Request, Response, NextFunction } from "express";

import type { UserAttributesWithRoles } from "../models/user";
import { electionService, timerService } from "../services";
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
    const { surname, firstName, post, manifesto, election_id } = req.body;

    if (!election_id) {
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
      election_id,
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
    const { shortLink } = req.params;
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
    const timers = await timerService.getAllTimers();
    const electionsWithStatus = elections.map((election) => {
      const timer = timers.find(
        (candidate) => candidate.election_id === election.election_id,
      );
      const startDate = timer?.startDate
        ? new Date(timer.startDate).getTime()
        : undefined;
      const endDate = timer?.endDate
        ? new Date(timer.endDate).getTime()
        : undefined;
      const status =
        !timer || (!startDate && !endDate)
          ? "inActive"
          : startDate !== undefined && startDate > Date.now()
            ? "active_preElectionCountdown"
            : startDate !== undefined &&
                endDate !== undefined &&
                startDate <= Date.now() &&
                endDate > Date.now()
              ? "active_election_live"
              : endDate !== undefined && endDate <= Date.now()
                ? "active_election_ended"
                : "inActive";

      return { ...election.toJSON(), status };
    });
    res.status(200).json(electionsWithStatus);
  } catch (error) {
    next(error);
  }
};

export const permitVoters = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { electionId, emails } = req.body as {
      electionId?: string;
      emails?: string[];
    };

    if (!electionId || !Array.isArray(emails) || emails.length === 0) {
      generateCustomError(
        "Election and at least one voter email are required",
        400,
      );
      return;
    }

    res.status(200).json({ electionId, permittedCount: emails.length });
  } catch (error) {
    next(error);
  }
};

export const importVoters = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.file) {
      generateCustomError("No voter file uploaded", 400);
      return;
    }

    res.status(200).json({
      electionId: req.body.electionId,
      fileName: req.file.originalname,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles casting of votes by a user.
 */
export const castVote = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, contestantId, electionId, position } = req.body;

    if (![userId, contestantId, electionId, position].every(Boolean)) {
      res.status(400).json({ message: "malformed request" });
      return;
    }

    const { positionVotes, contestantVotes } = await electionService.castVote(
      userId,
      contestantId,
      position,
      electionId,
    );

    res.json({ positionVotes, contestantVotes });
  } catch (error) {
    next(error);
  }
};

/**
 * Deletes all election data (admin only).
 */
export const deleteElection = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { organizationId } =
      (req.body as { organizationId?: string } | undefined) || {};
    if (organizationId) {
      await electionService.clearElectionData(organizationId);
    } else {
      await electionService.clearElectionData();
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
  permitVoters,
  importVoters,
  castVote,
  deleteElection,
};
