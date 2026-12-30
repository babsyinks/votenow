import type { Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

import { getVisitorIp } from "../helpers/getVisitorIp";

const sharedSettings = {
  windowMs: 15 * 60 * 1000,
  legacyHeaders: false,
  message: {
    error: {
      message: "Too many codes were requested. Wait 15 minutes, then try again",
    },
  },
};

/**
 * Many people can share one network, such as a school's, so this only stops mass requests. Refused
 * requests count too, because they tell which emails have an account.
 */
const limitByNetwork = rateLimit({
  ...sharedSettings,
  limit: 100,
  keyGenerator: (req: Request) => ipKeyGenerator(getVisitorIp(req)),
});

/**
 * Stops people from filling one inbox with codes. Refused requests don't send any, so they don't
 * count.
 */
const limitByEmail = rateLimit({
  ...sharedSettings,
  limit: 5,
  skipFailedRequests: true,
  keyGenerator: ({ body }: Request) => {
    const { email } = (body ?? {}) as Record<string, unknown>;
    return String(email).trim().toLowerCase();
  },
});

/** Limits how many sign up codes can be requested, for one email and from one network. */
export const limitSignupCodes = [limitByNetwork, limitByEmail];
