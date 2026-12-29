import type { Response } from "express";
import jwt from "jsonwebtoken";

import { cookieSettings } from "./setCookies";
import { VOTER_TOKEN_LIFETIME } from "../config/tokenLifetimes";

const COOKIE_NAME = "voter_token";

/** Says whose session it is. It has no user, so it can't open anything that needs an account. */
export interface VoterSession {
  electionId: string;
  keyVoterId: string;
  /** When their key was made, in milliseconds. A newer key ends the session. */
  keyIssuedAt: number;
}

/**
 * Starts a session for someone who signed in with a Voter ID and Key. The cookie goes when the
 * browser closes, as many people may use the same device.
 */
export const setVoterCookie = (res: Response, session: VoterSession) => {
  const token = jwt.sign(
    { voter: session },
    process.env.ACCESS_TOKEN_SECRET as string,
    { expiresIn: VOTER_TOKEN_LIFETIME },
  );
  return res.cookie(COOKIE_NAME, token, cookieSettings);
};

export const clearVoterCookie = (res: Response) =>
  res.clearCookie(COOKIE_NAME, cookieSettings);

/** Returns the session in a request's cookies, or null if there is none or it has expired. */
export const readVoterCookie = (
  cookies: Record<string, string | undefined>,
): VoterSession | null => {
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  try {
    const { voter } = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET as string,
    ) as { voter?: VoterSession };
    return voter ?? null;
  } catch {
    return null;
  }
};

export const hasVoterCookie = (
  cookies: Record<string, string | undefined>,
): boolean => Boolean(cookies[COOKIE_NAME]);
