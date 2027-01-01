import { Request, Response, NextFunction } from "express";

import { organizationManagementService, smsCreditsService } from "../services";
import generateCustomError from "../utils/generateCustomError";

/** The most credits that can be added at once, to catch slips such as an extra digit. */
const MAX_SMS_CREDITS = 1000000;

/**
 * Lists every organization, or those matching all or part of a name.
 */
export const listOrganizations = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const name =
      typeof req.query.name === "string" ? req.query.name.trim() : "";
    res.json(await organizationManagementService.listOrganizations(name));
  } catch (error) {
    next(error);
  }
};

/**
 * Adds SMS credits that an organization paid for. A negative amount takes some back.
 */
export const addSmsCredits = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { organizationId } = req.params as { organizationId: string };
    const { amount } = req.body as { amount?: unknown };
    const isValid =
      Number.isInteger(amount) &&
      amount !== 0 &&
      Math.abs(amount as number) <= MAX_SMS_CREDITS;
    if (!isValid) {
      generateCustomError(
        `Enter a whole number of credits, up to ${MAX_SMS_CREDITS}`,
        400,
      );
    }
    const smsCredits = await smsCreditsService.addCredits(
      organizationId,
      amount as number,
    );
    res.json({ smsCredits });
  } catch (error) {
    next(error);
  }
};

export default { listOrganizations, addSmsCredits };
