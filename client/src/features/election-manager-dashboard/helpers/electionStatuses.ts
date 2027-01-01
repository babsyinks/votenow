import type {
  Election,
  ElectionStatus,
} from "features/election-manager-dashboard/types/election.type";

interface StatusDetails {
  label: string;
  /** What a manager usually wants to do next with an election in this status. */
  action: string;
  badgeClassName: string;
  emptyMessage: string;
}

/** Every status, in the order elections and tabs are listed. */
export const ELECTION_STATUSES: Record<ElectionStatus, StatusDetails> = {
  live: {
    label: "Live",
    action: "View progress",
    badgeClassName: "bg-green-100 text-green-800",
    emptyMessage: "No elections are open for voting right now.",
  },
  upcoming: {
    label: "Upcoming",
    action: "Continue setup",
    badgeClassName: "bg-blue-100 text-blue-900",
    emptyMessage: "No elections are waiting to open.",
  },
  "not-scheduled": {
    label: "Not scheduled",
    action: "Continue setup",
    badgeClassName: "bg-amber-100 text-amber-900",
    emptyMessage: "Every election has its voting dates.",
  },
  concluded: {
    label: "Concluded",
    action: "View results",
    badgeClassName: "bg-slate-200 text-slate-800",
    emptyMessage: "No elections have ended yet.",
  },
};

export type ElectionFilter = "all" | ElectionStatus;

export const STATUS_ORDER = Object.keys(ELECTION_STATUSES) as ElectionStatus[];

export const filterElections = (
  elections: Election[],
  filter: ElectionFilter,
) =>
  filter === "all"
    ? elections
    : elections.filter(({ status }) => status === filter);
