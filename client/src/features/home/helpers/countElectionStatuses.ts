import type { DashboardElection } from "features/dashboard/types/dashboardTypes";
import {
  mapTimerStatusToElectionStatus,
  type ElectionStatus,
} from "features/election/utils/mapTimerStatusToElectionStatus";
import { daySeconds } from "features/timer/data/timePartsInSeconds";

type Schedule = Pick<DashboardElection, "startDate" | "endDate">;

const WEEK = 7 * daySeconds * 1000;

/** The statuses that are shown, in the order an election goes through them. */
const SHOWN_STATUSES: ElectionStatus[] = [
  "active_preElectionCountdown",
  "active_election_live",
  "active_election_ended",
];

const getStatus = (election: Schedule) => {
  const startDate = new Date(election.startDate).getTime();
  const endDate = new Date(election.endDate).getTime();
  const status = mapTimerStatusToElectionStatus({ startDate, endDate });
  const isOld =
    status === "active_election_ended" && endDate < Date.now() - WEEK;
  return isOld ? "inActive" : status;
};

/**
 * Counts how many elections have each status right now. Elections that ended over a week ago are
 * left out, and so are statuses that no election has.
 */
export default function countElectionStatuses(elections: Schedule[]) {
  const statuses = elections.map(getStatus);

  return SHOWN_STATUSES.map((status) => ({
    status,
    count: statuses.filter((current) => current === status).length,
  })).filter(({ count }) => count > 0);
}
