import type { Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

import { getVisitorIp } from "../helpers/getVisitorIp";

/**
 * Limits requests that make the server email whoever is named in the body. Each call counts
 * separately.
 *
 * @param requested - What is requested, for the message shown past the limit
 */
const limitEmailRequests = (requested: string) => {
  const sharedSettings = {
    windowMs: 15 * 60 * 1000,
    legacyHeaders: false,
    message: {
      error: {
        message: `Too many ${requested} were requested. Wait 15 minutes, then try again`,
      },
    },
  };

  /**
   * Many people can share one network, such as a school's, so this only stops mass requests.
   * Refused requests count too, because they can tell which emails have an account.
   */
  const limitByNetwork = rateLimit({
    ...sharedSettings,
    limit: 100,
    keyGenerator: (req: Request) => ipKeyGenerator(getVisitorIp(req)),
  });

  /**
   * Stops people from filling one inbox. Refused requests don't send any email, so they don't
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

  return [limitByNetwork, limitByEmail];
};

/** Limits how many sign up codes can be requested, for one email and from one network. */
export const limitSignupCodes = limitEmailRequests("codes");

/** Limits how many password reset links can be requested, for one email and from one network. */
export const limitResetLinks = limitEmailRequests("reset links");
