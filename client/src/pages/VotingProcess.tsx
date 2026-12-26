import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import useCountdownStatus from "hooks/useCountdownStatus";
import {
  activeElectionId,
  setActiveElectionId,
  setAllElectionData,
} from "features/election/electionSlice";
import ElectionDetails from "features/election/components/ElectionDetails";
import PreElectionCountDown from "features/timer/components/preElectionTimer/PreElectionCountDown";
import useElectionShortLink from "features/election/hooks/useElectionShortLink";
import {
  fetchThenSetCurrentTimerStatus,
  timerData,
} from "features/timer/timerSlice";
import type { AppDispatch } from "app/rootReducer";

function VotingProcess() {
  const dispatch = useDispatch<AppDispatch>();
  const timer = useSelector(timerData);
  const currentElectionId = useSelector(activeElectionId);
  const { shortLink, electionId, isLoading, error } = useElectionShortLink();
  const [timerLoadedForElection, setTimerLoadedForElection] = useState<
    string | null
  >(null);
  const [timerLoadErrorForElection, setTimerLoadErrorForElection] = useState<
    string | null
  >(null);
  useCountdownStatus(timer.startDate || Date.now());

  useEffect(() => {
    if (!shortLink) {
      dispatch(setActiveElectionId(null));
      dispatch(setAllElectionData([]));
      return;
    }

    if (!electionId) return;

    let isCurrentRequest = true;
    setTimerLoadedForElection(null);
    setTimerLoadErrorForElection(null);
    dispatch(setActiveElectionId(electionId));
    dispatch(setAllElectionData([]));
    dispatch(fetchThenSetCurrentTimerStatus(electionId))
      .unwrap()
      .then(() => {
        if (isCurrentRequest) setTimerLoadedForElection(electionId);
      })
      .catch(() => {
        if (isCurrentRequest) setTimerLoadErrorForElection(electionId);
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [dispatch, electionId, shortLink]);

  if (!shortLink) {
    return <p>Open this election using its election-specific voting link.</p>;
  }
  if (isLoading) return <p role="status">Loading election...</p>;
  if (shortLink && error) {
    return <p role="alert">{error.message || "Election link not found."}</p>;
  }
  if (shortLink && !electionId) {
    return <p role="alert">Election link not found.</p>;
  }
  if (timerLoadErrorForElection === electionId) {
    return <p role="alert">Unable to load this election. Please try again.</p>;
  }
  if (
    shortLink &&
    (timerLoadedForElection !== electionId ||
      currentElectionId !== electionId)
  ) {
    return <p role="status">Loading election...</p>;
  }

  if (timer.startDate && timer.startDate > Date.now())
    return <PreElectionCountDown endTime={timer.startDate} />;
  else return <ElectionDetails />;
}

export default VotingProcess;
