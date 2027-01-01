import { Request, Response, NextFunction } from "express";

import { requireText } from "../helpers/requestData";
import { keyVotersService } from "../services";
import generateCustomError from "../utils/generateCustomError";
import {
  clearVoterCookie,
  readVoterCookie,
  setVoterCookie,
} from "../utils/voterToken";

/**
 * Starts a session for a voter in one election. It replaces any other voter's on the same device.
 */
export const signIn = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { electionId, voterId, key } = req.body as Record<string, unknown>;
    const voter = await keyVotersService.findByCodes(
      requireText(electionId, "An election is required"),
      requireText(voterId, "Enter your Voter ID"),
      requireText(key, "Enter your Voter Key"),
    );
    // The same answer for both mistakes, so it doesn't tell which Voter IDs exist.
    if (!voter?.key_issued_at) {
      return generateCustomError("Wrong Voter ID or Key", 401);
    }
    setVoterCookie(res, {
      electionId: voter.election_id,
      keyVoterId: voter.key_voter_id,
      keyIssuedAt: voter.key_issued_at.getTime(),
    });
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Tells if this device has a voter's session for an election.
 */
export const getSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const session = readVoterCookie(req.cookies);
    const isForElection = session?.electionId === req.query.electionId;
    const voter =
      session && isForElection
        ? await keyVotersService.findBySession(session)
        : null;
    res.json({ isSignedIn: Boolean(voter) });
  } catch (error) {
    next(error);
  }
};

/**
 * Ends the voter's session. A user who is signed in to an account on this device stays signed in.
 */
export const signOut = (_req: Request, res: Response): void => {
  clearVoterCookie(res).json({ message: "success" });
};

export default { signIn, getSession, signOut };
