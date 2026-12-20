import { Request, Response, NextFunction } from "express";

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
    const {
      startDate,
      endDate,
      electionId: requestElectionId,
      election_id,
    } = req.body as {
      startDate?: string | Date;
      endDate?: string | Date;
      electionId?: string;
      election_id?: string;
    };
    const electionId = requestElectionId || election_id;

    if (!electionId) {
      generateCustomError("An election is required to set its timer", 400);
      return;
    }
    if (!startDate || !endDate) {
      generateCustomError("Start and end dates must be set!", 400);
      return;
    }

    const matchingTimer = await timerService.findTimerByElectionId(electionId);

    const timerData = {
      election_id: electionId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    };
    if (
      Number.isNaN(timerData.startDate.getTime()) ||
      Number.isNaN(timerData.endDate.getTime())
    ) {
      generateCustomError("Start and end dates must be valid dates", 400);
      return;
    }

    if (!matchingTimer) {
      await timerService.createTimer(timerData);
    } else {
      await timerService.updateExistingTimer(matchingTimer, timerData);
    }

    res.json({ startDate, endDate, electionId });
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
    const electionId =
      typeof req.query?.electionId === "string"
        ? req.query.electionId
        : undefined;
    const timer = electionId
      ? timers.find((candidate) => candidate.election_id === electionId)
      : timers[0];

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
    const { electionId: requestElectionId, election_id } =
      (req.body as { electionId?: string; election_id?: string } | undefined) ||
      {};
    const electionId = requestElectionId || election_id;
    if (!electionId) {
      generateCustomError("An election is required to cancel its timer", 400);
      return;
    }
    await timerService.clearTimer([electionId]);
    res.json({});
  } catch (error) {
    next(error);
  }
};
