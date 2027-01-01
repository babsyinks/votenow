import { Request, Response, NextFunction } from "express";

import { readSmsReport } from "../config/smsProvider";
import { keySendingService } from "../services";

/** What Brevo's events mean. Any others, such as "opened", don't matter here. */
const EMAIL_EVENTS: Record<string, { isDelivered: boolean } | undefined> = {
  delivered: { isDelivered: true },
  hard_bounce: { isDelivered: false },
  soft_bounce: { isDelivered: false },
  blocked: { isDelivered: false },
  invalid_email: { isDelivered: false },
  error: { isDelivered: false },
};

/**
 * Saves whether an email with a voter's key arrived. Reports about other emails change nothing.
 */
export const saveEmailReport = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { event, "message-id": messageId } = (req.body ?? {}) as Record<
      string,
      unknown
    >;
    const outcome = EMAIL_EVENTS[String(event)];
    if (outcome && typeof messageId === "string") {
      await keySendingService.saveReport(
        "email",
        messageId,
        outcome.isDelivered,
      );
    }
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

/**
 * Saves whether a text with a voter's key arrived.
 */
export const saveSmsReport = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const report = readSmsReport(req.body);
    if (report) {
      await keySendingService.saveReport(
        "sms",
        report.messageId,
        report.isDelivered,
      );
    }
    res.json({ message: "success" });
  } catch (error) {
    next(error);
  }
};

export default { saveEmailReport, saveSmsReport };
