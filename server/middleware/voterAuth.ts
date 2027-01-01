import type { Request, Response, NextFunction } from "express";

import { checkAuthenticationStatus } from "./auth";
import { keyVotersService } from "../services";
import { hasVoterCookie, readVoterCookie } from "../utils/voterToken";

/** Returns the election that a voter asks about or votes in. */
const getElectionId = (req: Request): unknown =>
  (req.body as { electionId?: unknown } | undefined)?.electionId ??
  req.query.electionId;

/**
 * Lets in people who signed in to the election with a Voter ID and Key, and otherwise anyone with
 * an account. Which of them may vote depends on the election.
 */
export const checkVoterStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const session = readVoterCookie(req.cookies);
    if (session && session.electionId === getElectionId(req)) {
      const voter = await keyVotersService.findBySession(session);
      if (voter) {
        req.keyVoter = voter;
        next();
        return;
      }
    }
  } catch (error) {
    next(error);
    return;
  }

  const { access_token, refresh_token } = req.cookies;
  if (hasVoterCookie(req.cookies) && !access_token && !refresh_token) {
    // Not 401, which makes the client try to renew an account's session.
    const message = "Your session has ended. Enter your Voter ID and Key again";
    res.status(403).json({ error: { message } });
    return;
  }
  await checkAuthenticationStatus(req, res, next);
};

export default checkVoterStatus;
