import type { Request, Response, NextFunction } from "express";

import isSameText from "../utils/isSameText";

/**
 * Lets in only the email and SMS providers. They send MESSAGE_REPORT_SECRET as a bearer token or,
 * where that isn't possible, in the address.
 */
export const checkReportSecret = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const expected = process.env.MESSAGE_REPORT_SECRET;
  const given =
    req.headers.authorization?.replace(/^Bearer /i, "") ?? req.query.secret;
  if (!expected || typeof given !== "string" || !isSameText(given, expected)) {
    res.status(403).json({ error: { message: "Wrong secret" } });
    return;
  }
  next();
};

export default checkReportSecret;
