import { Request, Response, NextFunction } from "express";

import { Timer } from "../models/timer";
import type { TimerAttributes } from "../models/timer";
import { timerService } from "../services";
import generateCustomError from "../utils/generateCustomError";

/**
 * Create or update a timer.
 */
export const setTimer = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { startDate, endDate, electionId } = req.body as {
      startDate?: string | Date;
      endDate?: string | Date;
      electionId?: string;
    };

    if (!startDate || !endDate) {
      generateCustomError("Start and end dates must be set!", 400);
    }

    // Fetch all timers (using raw for plain objects)
    const timers = (await timerService.getAllTimers({
      raw: true,
    })) as Timer[];

    const matchingTimer = electionId
      ? timers.find((timer) => timer.election_id === electionId)
      : timers[0];

    const timerData = {
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      ...(electionId ? { election_id: electionId } : {}),
    };

    if (!matchingTimer) {
      await timerService.createTimer(
        timerData as Parameters<typeof timerService.createTimer>[0],
      );
    } else {
      await timerService.updateExistingTimer(matchingTimer, timerData);
    }

    res.json({ startDate, endDate });
  } catch (error) {
    next(error);
  }
};

/**
 * Get the current timer status (start and end timestamps).
 */
export const getTimerStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const timers: TimerAttributes[] = await timerService.getAllTimers();
    const timer = timers[0];

    let timerObj: Partial<
      Record<
        keyof Pick<TimerAttributes, "startDate" | "endDate">,
        number | Date | undefined
      >
    >;

    if (!timer) {
      timerObj = {};
    } else {
      timerObj = {
        startDate: timer.startDate
          ? new Date(timer.startDate).getTime()
          : timer.startDate,
        endDate: timer.endDate
          ? new Date(timer.endDate).getTime()
          : timer.endDate,
      };
    }

    res.json(timerObj);
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel and clear the timer.
 */
export const cancelTimer = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { electionId } =
      (req.body as { electionId?: string } | undefined) || {};
    if (electionId) {
      await timerService.clearTimer([electionId]);
    } else {
      await timerService.clearTimer();
    }
    res.json({});
  } catch (error) {
    next(error);
  }
};
