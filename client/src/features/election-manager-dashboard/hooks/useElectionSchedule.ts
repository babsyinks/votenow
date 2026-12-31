import { format } from "date-fns";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { usePending } from "hooks/usePending";
import { useState } from "react";

import { useChangeRequest } from "./useChangeRequest";

const TIMER_URL = "/api/v1/timer";

const toInputValue = (date?: string) =>
  date ? format(new Date(date), "yyyy-MM-dd'T'HH:mm") : "";

/**
 * Holds the dates in an election's schedule form, and saves or clears them. Calls onChange after
 * each change. `errorMessage` says why the dates could not be saved, and a toast says why they
 * could not be cleared. `isClearing` lasts until onChange is done, so that the election is up to
 * date by then.
 */
export const useElectionSchedule = (
  election: Pick<Election, "id" | "startDate" | "endDate">,
  onChange: () => void | Promise<void>,
) => {
  const [startDate, setStartDate] = useState(toInputValue(election.startDate));
  const [endDate, setEndDate] = useState(toInputValue(election.endDate));
  const saving = useChangeRequest();
  const clearing = useChangeRequest("The schedule was not cleared");
  const { isPending: isClearing, track } = usePending();

  const save = async () => {
    if (!startDate || !endDate) {
      saving.showError("Please select both start and end dates");
      return;
    }
    if (new Date(startDate) >= new Date(endDate)) {
      saving.showError("End date must be after start date");
      return;
    }

    const saved = await saving.send(
      {
        params: {
          method: "POST",
          url: `${TIMER_URL}/set`,
          data: {
            electionId: election.id,
            startDate: new Date(startDate).toISOString(),
            endDate: new Date(endDate).toISOString(),
          },
        },
      },
      "Election schedule set successfully!",
    );
    if (saved) await onChange();
  };

  const clear = async () => {
    saving.clearError();
    const cleared = await clearing.send(
      {
        params: {
          method: "DELETE",
          url: `${TIMER_URL}/cancel`,
          data: { electionId: election.id },
        },
      },
      "Election schedule cleared",
    );
    if (!cleared) return;
    setStartDate("");
    setEndDate("");
    await onChange();
  };

  return {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    /** Whether the election has saved dates, whatever is in the form. */
    isScheduled: Boolean(election.startDate || election.endDate),
    isSaving: saving.isSaving,
    isClearing,
    errorMessage: saving.errorMessage,
    clearError: saving.clearError,
    save,
    clear: () => track(clear()),
  };
};
