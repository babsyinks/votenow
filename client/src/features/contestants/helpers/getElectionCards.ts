import type {
  DashboardElection,
  DashboardElections,
} from "features/dashboard/types/dashboardTypes";

export interface ElectionCard extends Pick<
  DashboardElection,
  "electionId" | "name" | "organizationName" | "shortLink" | "contestantCount"
> {
  status: "Active" | "Upcoming" | "Concluded";
  /** What happens on the date, e.g. "Closes". */
  event: string;
  date: string;
  /** Tells the statuses apart on the dial. */
  color: string;
}

/** Turns the user's elections into cards: first the active ones, then upcoming and concluded. */
export const getElectionCards = ({
  active,
  upcoming,
  concluded,
}: DashboardElections): ElectionCard[] => [
  ...active.map((election) => ({
    ...election,
    status: "Active" as const,
    event: "Closes",
    date: election.endDate,
    color: "#1d4ed8",
  })),
  ...upcoming.map((election) => ({
    ...election,
    status: "Upcoming" as const,
    event: "Opens",
    date: election.startDate,
    color: "#fbbf24",
  })),
  ...concluded.map((election) => ({
    ...election,
    status: "Concluded" as const,
    event: "Ended",
    date: election.endDate,
    color: "#8fb0f5",
  })),
];
