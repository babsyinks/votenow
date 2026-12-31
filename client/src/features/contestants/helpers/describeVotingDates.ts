import { format } from "date-fns";

import type { ContestantsResponse } from "../types/electionContestantsTypes";

/** Says when voting opens, closes or closed, e.g. "Voting closes on Jan 2, 2027, 5:00 PM." */
export const describeVotingDates = ({
  startDate,
  endDate,
}: Pick<ContestantsResponse, "startDate" | "endDate">) => {
  if (!startDate || !endDate) return "Voting has no dates yet.";
  const [start, end] = [new Date(startDate), new Date(endDate)];
  const describe = (event: string, date: Date) =>
    `Voting ${event} on ${format(date, "MMM d, yyyy, h:mm a")}.`;

  if (start > new Date()) return describe("opens", start);
  return describe(end > new Date() ? "closes" : "closed", end);
};
