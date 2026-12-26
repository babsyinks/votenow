import {
  format,
  formatDistanceToNowStrict,
  isSameDay,
  isSameYear,
  isThisYear,
} from "date-fns";
import type { Election } from "features/election-manager-dashboard/types/election.type";

const DATE = "MMM d, yyyy";

/** Spells a moment out, e.g. "Monday 28 December at 6:00 pm". Other years are named. */
const spellOut = (date: string) => {
  const year = isThisYear(new Date(date)) ? "" : " yyyy";
  return format(new Date(date), `EEEE d MMMM${year} 'at' h:mm aaa`);
};

/** The next or last important moment, e.g. "Voting closes on Monday 28 December at 6:00 pm." */
export const describeSchedule = ({ status, startDate, endDate }: Election) => {
  if (!startDate || !endDate) return "No voting dates yet.";
  if (status === "upcoming") return `Voting opens on ${spellOut(startDate)}.`;
  return `Voting ${status === "live" ? "closes" : "closed"} on ${spellOut(endDate)}.`;
};

/** The days voting runs, e.g. "Dec 24 to Dec 28, 2026". */
export const describeVotingPeriod = ({ startDate, endDate }: Election) => {
  if (!startDate || !endDate) return "No dates yet";
  const [start, end] = [new Date(startDate), new Date(endDate)];
  if (isSameDay(start, end)) return format(start, DATE);
  const startFormat = isSameYear(start, end) ? "MMM d" : DATE;
  return `${format(start, startFormat)} to ${format(end, DATE)}`;
};

/** How long until a date, e.g. 17 and "days". */
export const getCountdown = (date: string) => {
  const [figure, unit] = formatDistanceToNowStrict(new Date(date)).split(" ");
  return { figure, unit };
};

/** How many people voted, e.g. "23" and "people voted so far" or "of 50 people voted so far". */
export const getVotedFigure = ({
  status,
  votedCount,
  voterCount,
}: Election) => {
  const total = voterCount ? `of ${voterCount.toLocaleString()} ` : "";
  const people = (voterCount ?? votedCount) === 1 ? "person" : "people";
  return {
    figure: votedCount.toLocaleString(),
    caption: `${total}${people} voted${status === "live" ? " so far" : ""}`,
  };
};
