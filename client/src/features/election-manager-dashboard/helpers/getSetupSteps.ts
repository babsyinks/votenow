import type { Election } from "features/election-manager-dashboard/types/election.type";

import { describeVotingPeriod } from "./describeElection";

export type SetupStepKey = "schedule" | "positions" | "contestants" | "voters";

export interface SetupStep {
  key: SetupStepKey;
  title: string;
  details: string;
  isDone: boolean;
}

/** Lists what there is to set up before an election opens, and what is already done. */
export const getSetupSteps = (
  election: Election,
  positions: string[],
): SetupStep[] => {
  const { voterCount, signInMethod } = election;
  const noVoters =
    signInMethod === "voter_key" ? "None yet" : "Open to everyone";
  const contestantCount = election.ballot.reduce(
    (count, { contestants }) => count + contestants.length,
    0,
  );
  return [
    {
      key: "schedule",
      title: "Schedule",
      details: describeVotingPeriod(election),
      isDone: Boolean(election.startDate && election.endDate),
    },
    {
      key: "positions",
      title: "Positions",
      details: positions.length > 0 ? `${positions.length} added` : "None yet",
      isDone: positions.length > 0,
    },
    {
      key: "contestants",
      title: "Contestants",
      details: contestantCount > 0 ? `${contestantCount} added` : "None yet",
      // Every position on the list needs someone standing for it.
      isDone:
        contestantCount > 0 && election.ballot.length === positions.length,
    },
    {
      key: "voters",
      title: "Voters",
      details: voterCount ? `${voterCount} added` : noVoters,
      isDone: Boolean(voterCount),
    },
  ];
};

/** Says what is left to set up, e.g. "Contestants and voters still to finish." */
export const describeRemainingSetup = (election: Election) => {
  const titles = getSetupSteps(election, election.positions)
    .filter(({ isDone }) => !isDone)
    .map(({ title }, index) => (index === 0 ? title : title.toLowerCase()));
  if (titles.length === 0) return "Everything is ready.";

  const last = titles.pop();
  const list = titles.length > 0 ? `${titles.join(", ")} and ${last}` : last;
  return `${list} still to finish.`;
};
