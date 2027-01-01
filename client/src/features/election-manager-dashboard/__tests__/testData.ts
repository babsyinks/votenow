import type { ElectionResponse } from "features/election-manager-dashboard/helpers/toElections";
import type { Election } from "features/election-manager-dashboard/types/election.type";

const HOUR = 3600000;

/** A date the given number of hours from now. */
export const hoursFromNow = (hours: number) =>
  new Date(Date.now() + hours * HOUR).toISOString();

export const createContestant = (firstname: string, surname = "Obi") => ({
  contestant_id: `contestant-${firstname}`,
  firstname,
  surname,
  manifesto: "<p>Better meals</p>",
  profile: "",
  picture: "",
});

export const createElection = (
  overrides: Partial<Election> = {},
): Election => ({
  id: "election-1",
  name: "Student Union Election",
  status: "not-scheduled",
  url: "https://vote.example/short123",
  showLiveResults: true,
  allowVoteCancelling: false,
  voteCountdownSeconds: 5,
  signInMethod: "email",
  ballot: [],
  positions: overrides.ballot?.map(({ position }) => position) ?? [],
  votedCount: 0,
  ...overrides,
});

export const createElectionResponse = (
  overrides: Partial<ElectionResponse> = {},
): ElectionResponse => ({
  election_id: "election-1",
  name: "Student Union Election",
  short_link: "https://vote.example/short123",
  show_live_results: true,
  allow_vote_cancelling: false,
  vote_countdown_seconds: 5,
  sign_in_method: "email",
  status: "inActive",
  startDate: null,
  endDate: null,
  ballot: [],
  positions: [],
  votedCount: 0,
  ...overrides,
});
