import type { AppDispatch } from "app/rootReducer";
import { useAxios } from "hooks/useAxios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchThenSetCurrentTimerStatus,
  setTimerData,
  timerData,
  type TimerState,
} from "../timerSlice";

/** Loads when an election's voting opens and closes, and sets or cancels those dates. */
export const useElectionTimer = (electionId?: string) => {
  const dispatch = useDispatch<AppDispatch>();
  const { startDate, endDate } = useSelector(timerData);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const { error, triggerRequest, clearError } = useAxios<TimerState>();

  useEffect(() => {
    dispatch(setTimerData({}));
    setSuccessMessage("");
    clearError();
    if (electionId) dispatch(fetchThenSetCurrentTimerStatus(electionId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, electionId]);

  const save = async (
    method: "POST" | "DELETE",
    url: string,
    dates: TimerState,
    message: string,
  ) => {
    setIsSaving(true);
    setSuccessMessage("");
    clearError();
    const saved = await triggerRequest({
      params: { method, url, data: { ...dates, election_id: electionId } },
    });
    setIsSaving(false);
    if (!saved) return;
    dispatch(setTimerData(saved));
    setSuccessMessage(message);
  };

  return {
    startDate,
    endDate,
    isSaving,
    errorMessage: error?.message,
    clearError,
    successMessage,
    setTimer: (dates: Required<TimerState>) =>
      save("POST", "/api/v1/timer/set", dates, "The schedule was set."),
    cancelTimer: () =>
      save("DELETE", "/api/v1/timer/cancel", {}, "The schedule was cancelled."),
  };
};

export type ElectionTimer = ReturnType<typeof useElectionTimer>;
