import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "app/rootReducer";

/** The contestant that each position's pending vote is for. */
export type PendingVotes = Record<string, string>;

const initialState: PendingVotes = {};

/**
 * pendingVotesSlice
 *
 * Handles votes that voters can still cancel or that are being sent after their countdown, at most
 * one for each position. It is not saved in the browser, because a countdown ends with its page.
 */
const pendingVotesSlice = createSlice({
  name: "pendingVotes",
  initialState,
  reducers: {
    voteStarted(
      state,
      action: PayloadAction<{ position: string; contestantId: string }>,
    ) {
      state[action.payload.position] = action.payload.contestantId;
    },
    /** Called with the position once its vote was sent, refused or cancelled. */
    voteSettled(state, action: PayloadAction<string>) {
      delete state[action.payload];
    },
  },
});

export const { voteStarted, voteSettled } = pendingVotesSlice.actions;

export const getPendingContestantId =
  (position: string) =>
  (state: Pick<RootState, "pendingVotes">): string | undefined =>
    state.pendingVotes[position];

export const isAnyVotePending = (state: Pick<RootState, "pendingVotes">) =>
  Object.keys(state.pendingVotes).length > 0;

export default pendingVotesSlice.reducer;
