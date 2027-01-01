import type { AppDispatch } from "app/rootReducer";
import ElectionDetails from "features/election/components/ElectionDetails";
import VoterKeyGate from "features/election/components/voterKey/VoterKeyGate";
import {
  activeElectionId,
  setActiveElectionId,
  setAllElectionData,
  setUsesVoterKeys,
} from "features/election/electionSlice";
import useElectionShortLink from "features/election/hooks/useElectionShortLink";
import PreElectionCountDown from "features/timer/components/preElectionTimer/PreElectionCountDown";
import {
  fetchThenSetCurrentTimerStatus,
  timerData,
} from "features/timer/timerSlice";
import useCountdownStatus from "hooks/useCountdownStatus";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

function VotingProcess() {
  const dispatch = useDispatch<AppDispatch>();
  const timer = useSelector(timerData);
  const currentElectionId = useSelector(activeElectionId);
  const {
    shortLink,
    electionId,
    electionName,
    needsVoterKey,
    isLoading,
    error,
  } = useElectionShortLink();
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
    dispatch(setUsesVoterKeys(needsVoterKey));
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
  }, [dispatch, electionId, needsVoterKey, shortLink]);

  if (!shortLink) {
    return <p>Open this election using its election-specific voting link.</p>;
  }
  if (isLoading) return <p role="status">Loading election...</p>;
  if (shortLink && error) {
    return <p role="alert">{error.message || "Election link not found."}</p>;
  }
  if (!electionId) {
    return <p role="alert">Election link not found.</p>;
  }
  if (timerLoadErrorForElection === electionId) {
    return <p role="alert">Unable to load this election. Please try again.</p>;
  }
  if (
    shortLink &&
    (timerLoadedForElection !== electionId || currentElectionId !== electionId)
  ) {
    return <p role="status">Loading election...</p>;
  }

  if (timer.startDate && timer.startDate > Date.now()) {
    return (
      <PreElectionCountDown endTime={timer.startDate} shortLink={shortLink} />
    );
  }
  if (needsVoterKey) {
    return (
      <VoterKeyGate electionId={electionId} electionName={electionName}>
        <ElectionDetails electionName={electionName} />
      </VoterKeyGate>
    );
  }
  return <ElectionDetails electionName={electionName} />;
}

export default VotingProcess;
