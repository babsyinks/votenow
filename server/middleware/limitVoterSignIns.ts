import type { Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

import { getVisitorIp } from "../helpers/getVisitorIp";
import { normalizeCode } from "../helpers/voterCodes";

const WINDOW = 15 * 60 * 1000;

const sharedSettings = {
  windowMs: WINDOW,
  skipSuccessfulRequests: true,
  legacyHeaders: false,
  message: {
    error: {
      message: "Too many wrong tries. Wait 15 minutes, then try again",
    },
  },
};

/** Many voters can share one network, such as a school's, so this only stops mass guessing. */
const limitByNetwork = rateLimit({
  ...sharedSettings,
  limit: 100,
  keyGenerator: (req: Request) => ipKeyGenerator(getVisitorIp(req)),
});

/** Stops people from guessing one voter's key. */
const limitByVoter = rateLimit({
  ...sharedSettings,
  limit: 10,
  keyGenerator: ({ body }: Request) => {
    const { electionId, voterId } = (body ?? {}) as Record<string, unknown>;
    return `${String(electionId)}:${normalizeCode(String(voterId))}`;
  },
});

/** Limits failed tries to sign in with a Voter ID and Key. Successful ones don't count. */
export const limitVoterSignIns = [limitByNetwork, limitByVoter];
