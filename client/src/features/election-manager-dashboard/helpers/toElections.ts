import type {
  BallotPosition,
  Election,
  ElectionStatus,
  SignInMethod,
} from "features/election-manager-dashboard/types/election.type";

import { STATUS_ORDER } from "./electionStatuses";

export interface ElectionResponse {
  election_id: string;
  name: string;
  short_link?: string;
  show_live_results: boolean;
  allow_vote_cancelling: boolean;
  vote_countdown_seconds: number;
  sign_in_method: SignInMethod;
  status:
    | "inActive"
    | "active_preElectionCountdown"
    | "active_election_live"
    | "active_election_ended";
  startDate: string | null;
  endDate: string | null;
  ballot: BallotPosition[];
  positions: string[];
  votedCount: number;
  voterCount?: number;
}

export const DISPLAY_STATUSES: Record<
  ElectionResponse["status"],
  ElectionStatus
> = {
  inActive: "not-scheduled",
  active_preElectionCountdown: "upcoming",
  active_election_live: "live",
  active_election_ended: "concluded",
};

const toElection = (election: ElectionResponse): Election => ({
  id: election.election_id,
  name: election.name,
  status: DISPLAY_STATUSES[election.status],
  url: election.short_link?.replace(/\/+$/, ""),
  showLiveResults: election.show_live_results,
  allowVoteCancelling: election.allow_vote_cancelling,
  voteCountdownSeconds: election.vote_countdown_seconds,
  signInMethod: election.sign_in_method,
  startDate: election.startDate ?? undefined,
  endDate: election.endDate ?? undefined,
  ballot: election.ballot,
  positions: election.positions,
  votedCount: election.votedCount,
  voterCount: election.voterCount,
});

const time = (date?: string) => (date ? new Date(date).getTime() : 0);

/** Compares by status, then puts the most pressing dates first within each status. */
const byUrgency = (a: Election, b: Election) => {
  if (a.status !== b.status) {
    return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
  }
  if (a.status === "live") return time(a.endDate) - time(b.endDate);
  if (a.status === "upcoming") return time(a.startDate) - time(b.startDate);
  if (a.status === "concluded") return time(b.endDate) - time(a.endDate);
  return a.name.localeCompare(b.name);
};

/** Converts the server's elections for display, with the most urgent first. */
export const toElections = (elections: ElectionResponse[]): Election[] =>
  elections.map(toElection).sort(byUrgency);
