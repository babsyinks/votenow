import { voteSettled, voteStarted } from "features/election/pendingVotesSlice";
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import type { VoteChoice } from "./useCastVote";

interface VoteCountdownOptions extends VoteChoice {
  /** Called when the countdown ends, unless the vote was cancelled before. */
  castVote: () => Promise<void>;
}

/**
 * Counts down before a vote is sent, so that the voter can still cancel it. The vote stays pending
 * until the server has answered. If the button goes away before the countdown ends, the vote is not
 * sent, and a toast says so. The browser asks first when the voter closes or reloads the page.
 */
export const useVoteCountdown = ({
  contestantId,
  position,
  castVote,
}: VoteCountdownOptions) => {
  // Null when no countdown is running.
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const dispatch = useDispatch();
  const isCounting = secondsLeft !== null;

  const stopTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setSecondsLeft(null);
  };

  const start = (seconds: number) => {
    let remaining = seconds;
    setSecondsLeft(remaining);
    dispatch(voteStarted({ position, contestantId }));
    timer.current = setInterval(async () => {
      remaining -= 1;
      if (remaining > 0) {
        setSecondsLeft(remaining);
        return;
      }
      stopTimer();
      await castVote();
      dispatch(voteSettled(position));
    }, 1000);
  };

  const cancel = () => {
    stopTimer();
    dispatch(voteSettled(position));
  };

  useEffect(() => {
    if (!isCounting) return;
    // Each countdown has its own function, as removing a shared one would remove it for them all.
    const askBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Browsers from before 2024 need this instead.
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", askBeforeLeaving);
    return () => window.removeEventListener("beforeunload", askBeforeLeaving);
  }, [isCounting]);

  useEffect(
    () => () => {
      if (!timer.current) return;
      clearInterval(timer.current);
      timer.current = null;
      dispatch(voteSettled(position));
      toast.error("Your vote was not counted", {
        description:
          "The page changed before the countdown ended. Please vote again.",
      });
    },
    [dispatch, position],
  );

  return { secondsLeft, start, cancel };
};
