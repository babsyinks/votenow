import type { Request } from "express";

import generateCustomError from "../utils/generateCustomError";

/** Returns the election that checkAuthorizationStatus allowed the user to manage. */
export const getAuthorizedElectionId = (req: Request): string =>
  req.electionId ?? generateCustomError("An election is required", 400);

/** Returns a text without the spaces around it, or refuses the request when nothing is left. */
export const requireText = (value: unknown, message: string): string =>
  (typeof value === "string" && value.trim()) ||
  generateCustomError(message, 400);
