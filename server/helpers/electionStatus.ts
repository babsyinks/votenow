import type { TimerAttributes } from "../models/timer";

export type ElectionStatus =
  | "inActive"
  | "active_preElectionCountdown"
  | "active_election_live"
  | "active_election_ended";

/** Why an election isn't taking votes, for every status in which it isn't. */
export const VOTING_REFUSALS: Partial<Record<ElectionStatus, string>> = {
  inActive: "This election has no voting dates yet",
  active_preElectionCountdown: "Voting has not opened yet",
  active_election_ended: "Voting has closed",
};

/** Why contestants can't be edited or deleted, for every status in which they can't. */
export const CONTESTANT_LOCKS: Partial<Record<ElectionStatus, string>> = {
  active_election_live: "Contestants can't be changed while voting is open",
  active_election_ended: "Contestants can't be changed once voting has closed",
};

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
