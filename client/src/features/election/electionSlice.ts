import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "app/rootReducer";
import { fetchThenSetCurrentTimerStatus } from "features/timer/timerSlice";

import { ElectionCategory } from "./types/electionCategoryType";
import {
  mapTimerStatusToElectionStatus,
  TimerStatus,
  ElectionStatus,
} from "./utils/mapTimerStatusToElectionStatus";

/**
 * Whether this device has a voter's session for the election. It is "unknown" until the server says
 * so, and "finished" once a voter ended theirs.
 */
export type VoterSession = "unknown" | "active" | "none" | "finished";

export interface ElectionState {
  contestantsData: ElectionCategory[];
  electionStatus: ElectionStatus;
  activeElectionId: string | null;
  /** Whether voters may see how many votes each position and contestant has. */
  votesShown: boolean;
  /** How long voters can cancel a vote for before it is sent. Null when it is sent right away. */
  voteCountdownSeconds: number | null;
  /** Whether voters need a Voter ID and Key instead of an account. */
  usesVoterKeys: boolean;
  voterSession: VoterSession;
}

const initialState: ElectionState = {
  contestantsData: [],
  electionStatus: "inActive",
  activeElectionId: null,
  votesShown: false,
  voteCountdownSeconds: null,
  usesVoterKeys: false,
  voterSession: "unknown",
};

/**
 * electionSlice
 *
 * Handles election-related data and the election's current status.
 */
const electionSlice = createSlice({
  name: "election",
  initialState,
  reducers: {
    setAllElectionData(state, action: PayloadAction<ElectionCategory[]>) {
      state.contestantsData = action.payload;
    },
    setActiveElectionId(state, action: PayloadAction<string | null>) {
      state.activeElectionId = action.payload;
    },
    setVotesShown(state, action: PayloadAction<boolean>) {
      state.votesShown = action.payload;
    },
    setVoteCountdownSeconds(state, action: PayloadAction<number | null>) {
      state.voteCountdownSeconds = action.payload;
    },
    /** Called when an election is opened, so the session has to be looked up again. */
    setUsesVoterKeys(state, action: PayloadAction<boolean>) {
      state.usesVoterKeys = action.payload;
      state.voterSession = "unknown";
    },
    setVoterSession(state, action: PayloadAction<VoterSession>) {
      state.voterSession = action.payload;
    },
    updateVotes(
      state,
      action: PayloadAction<{
        positionVotes: string[];
        contestantVotes: string[];
        contestantId: string;
        position: string;
        votesShown: boolean;
      }>,
    ) {
      const { positionVotes, contestantVotes, contestantId, position } =
        action.payload;
      // Voting can hide the votes but not reveal them, as others' may be missing until a reload.
      state.votesShown = state.votesShown && action.payload.votesShown;
      const category = getByPosition(state.contestantsData, position);
      if (!category || !contestantId) return;
      if (updateContestantVote(category, contestantId, contestantVotes)) {
        updateTotalCategoryVotes(category, positionVotes);
      }
    },
    updateElectionStatusFromTimer(state, action: PayloadAction<TimerStatus>) {
      state.electionStatus = mapTimerStatusToElectionStatus(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(
      fetchThenSetCurrentTimerStatus.fulfilled,
      (state, action: PayloadAction<TimerStatus>) => {
        state.electionStatus = mapTimerStatusToElectionStatus(action.payload);
      },
    );
  },
});

const updateTotalCategoryVotes = (
  categoryObj: ElectionCategory,
  positionVotes: string[],
) => {
  categoryObj.positionVotes = positionVotes;
};

const findContestant = (categoryObj: ElectionCategory, contestantId: string) =>
  categoryObj.contestants.find((c) => c.contestant_id === contestantId);

const updateContestantVote = (
  categoryObj: ElectionCategory,
  contestantId: string,
  contestantVotes: string[],
): boolean => {
  const contestant = findContestant(categoryObj, contestantId);
  if (contestant) {
    contestant.votes = contestantVotes;
    return true;
  }
  return false;
};

const getByPosition = (data: ElectionCategory[], targetPosition: string) =>
  data.find(({ position }) => position === targetPosition);

export const {
  setAllElectionData,
  setActiveElectionId,
  setVotesShown,
  setVoteCountdownSeconds,
  setUsesVoterKeys,
  setVoterSession,
  updateVotes,
  updateElectionStatusFromTimer,
} = electionSlice.actions;

export const allElectionData = (state: Pick<RootState, "election">) =>
  state.election.contestantsData;

export const electionStatus = (state: Pick<RootState, "election">) =>
  state.election.electionStatus;

export const activeElectionId = (state: Pick<RootState, "election">) =>
  state.election.activeElectionId;

export const areVotesShown = (state: Pick<RootState, "election">) =>
  state.election.votesShown;

export const voteCountdownSeconds = (state: Pick<RootState, "election">) =>
  state.election.voteCountdownSeconds;

export const usesVoterKeys = (state: Pick<RootState, "election">) =>
  state.election.usesVoterKeys;

export const voterSession = (state: Pick<RootState, "election">) =>
  state.election.voterSession;

export const getAllVotesInACategory =
  (targetPosition: string) => (state: Pick<RootState, "election">) =>
    getByPosition(state.election.contestantsData, targetPosition)
      ?.positionVotes;

export const getAllContestantsInCategory =
  (targetPosition: string) => (state: Pick<RootState, "election">) =>
    getByPosition(state.election.contestantsData, targetPosition)?.contestants;

export const getContestantById =
  (contestantId: string, targetPosition: string) =>
  (state: Pick<RootState, "election">) =>
    getByPosition(
      state.election.contestantsData,
      targetPosition,
    )?.contestants.find((c) => c.contestant_id === contestantId);

export default electionSlice.reducer;
