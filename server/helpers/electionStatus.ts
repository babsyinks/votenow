import type { TimerAttributes } from "../models/timer";

export type ElectionStatus =
  | "inActive"
  | "active_preElectionCountdown"
  | "active_election_live"
  | "active_election_ended";

/**
 * Derives an election's current status from its timer. An election without a usable schedule is
 * "inActive".
 */
export const getElectionStatus = (
  timer?: Pick<TimerAttributes, "startDate" | "endDate"> | null,
): ElectionStatus => {
  const now = Date.now();
  const start = timer?.startDate && new Date(timer.startDate).getTime();
  const end = timer?.endDate && new Date(timer.endDate).getTime();

  if (start && start > now) return "active_preElectionCountdown";
  if (end && end <= now) return "active_election_ended";
  if (start && end) return "active_election_live";
  return "inActive";
};
