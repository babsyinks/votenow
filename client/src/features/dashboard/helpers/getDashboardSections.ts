import { format, formatDistanceToNowStrict } from "date-fns";
import { CalendarDays, ChartColumn, Trophy, Vote } from "lucide-react";

import type {
  DashboardElection,
  DashboardElections,
  DashboardRow,
  DashboardSection,
} from "../types/dashboardTypes";

const DATE = "MMM d, yyyy";
const DATE_AND_TIME = "MMM d, yyyy, h:mm a";

const getCaption = (count: number, text: string, emptyText: string) =>
  count === 0 ? emptyText : `${count === 1 ? "election" : "elections"} ${text}`;

const toRow = (
  { electionId, name, organizationName, shortLink }: DashboardElection,
  page: "vote" | "results" | "statistics",
  schedule: string,
  tag: string,
): DashboardRow => ({
  id: electionId,
  name,
  details: [organizationName, schedule].filter(Boolean).join(" · "),
  tag,
  to: `/${shortLink}/${page}`,
});

/** Turns the user's elections into the four dashboard cards and their lists. */
export default function getDashboardSections({
  active,
  upcoming,
  concluded,
}: DashboardElections): DashboardSection[] {
  const ended = ({ endDate }: DashboardElection) =>
    `Ended ${format(new Date(endDate), DATE)}`;

  return [
    {
      key: "active",
      title: "Active Elections",
      icon: Vote,
      caption: getCaption(
        active.length,
        "open for voting",
        "No elections open right now",
      ),
      hint: "Select an election to open it and cast your vote.",
      isLive: active.length > 0,
      rows: active.map((election) => {
        const end = new Date(election.endDate);
        return toRow(
          election,
          "vote",
          `Closes ${format(end, DATE_AND_TIME)}`,
          `${formatDistanceToNowStrict(end)} left`,
        );
      }),
    },
    {
      key: "upcoming",
      title: "Upcoming Elections",
      icon: CalendarDays,
      caption: getCaption(
        upcoming.length,
        "scheduled to open",
        "Nothing scheduled yet",
      ),
      hint: "These elections have not opened for voting yet.",
      isLive: false,
      rows: upcoming.map((election) => {
        const start = new Date(election.startDate);
        return toRow(
          election,
          "vote",
          `Opens ${format(start, DATE_AND_TIME)}`,
          `Opens in ${formatDistanceToNowStrict(start)}`,
        );
      }),
    },
    {
      key: "results",
      title: "Election Results",
      icon: Trophy,
      caption: getCaption(
        concluded.length,
        "concluded, with results",
        "No results yet",
      ),
      hint: "Select an election to see who won.",
      isLive: false,
      rows: concluded.map((election) =>
        toRow(election, "results", ended(election), "Results ready"),
      ),
    },
    {
      key: "statistics",
      title: "Election Statistics",
      icon: ChartColumn,
      caption: getCaption(
        concluded.length,
        "with a vote breakdown",
        "No statistics yet",
      ),
      hint: "Select an election to see its vote breakdown.",
      isLive: false,
      rows: concluded.map((election) =>
        toRow(election, "statistics", ended(election), "Vote breakdown"),
      ),
    },
  ];
}
