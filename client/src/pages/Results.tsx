import type { AppDispatch } from "app/rootReducer";
import { userAuth } from "features/auth/userAuthSlice";
import VoterKeyGate from "features/election/components/voterKey/VoterKeyGate";
import {
  activeElectionId,
  electionStatus,
  setActiveElectionId,
  setUsesVoterKeys,
} from "features/election/electionSlice";
import useElectionShortLink from "features/election/hooks/useElectionShortLink";
import ElectionResults, {
  type ResultsView,
} from "features/results/components/ElectionResults";
import { fetchThenSetCurrentTimerStatus } from "features/timer/timerSlice";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

interface ResultsProps {
  /** Which view of the concluded election to show. */
  view?: ResultsView;
}

function Results({ view = "results" }: ResultsProps) {
  const [timerLoadedForElection, setTimerLoadedForElection] = useState<
    string | null
  >(null);
  const [timerLoadErrorForElection, setTimerLoadErrorForElection] = useState<
    string | null
  >(null);
  const statusOfElection = useSelector(electionStatus);
  const currentElectionId = useSelector(activeElectionId);
  const dispatch = useDispatch<AppDispatch>();
  const userIsAuthenticated = useSelector(userAuth);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    shortLink,
    electionId,
    electionName,
    needsVoterKey,
    isLoading,
    error: shortLinkError,
  } = useElectionShortLink();
  // People with an account, such as the election's manager, can see the results without a key.
  const isKeyVoter = needsVoterKey && !userIsAuthenticated;

  useEffect(() => {
    if (userIsAuthenticated || isLoading || needsVoterKey) return;
    navigate("/signin", {
      replace: true,
      state: { from: location.pathname },
    });
  }, [
    isLoading,
    location.pathname,
    navigate,
    needsVoterKey,
    userIsAuthenticated,
  ]);

  useEffect(() => {
    if (!shortLink) {
      dispatch(setActiveElectionId(null));
      return;
    }
    if (!electionId) return;

    let isCurrentRequest = true;
    setTimerLoadedForElection(null);
    setTimerLoadErrorForElection(null);
    dispatch(setActiveElectionId(electionId));
    dispatch(setUsesVoterKeys(needsVoterKey));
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
    return <p>Open this election using its election-specific results link.</p>;
  }
  if (isLoading) return <p role="status">Loading election...</p>;
  if (shortLinkError) {
    return (
      <p role="alert">{shortLinkError.message || "Election link not found."}</p>
    );
  }
  if (!electionId) {
    return <p role="alert">Election link not found.</p>;
  }
  if (timerLoadErrorForElection === electionId) {
    return <p role="alert">Unable to load this election&apos;s timer.</p>;
  }
  if (
    timerLoadedForElection !== electionId ||
    currentElectionId !== electionId
  ) {
    return <p role="status">Loading results...</p>;
  }

  const results = (
    <ElectionResults
      electionId={electionId}
      hasEnded={statusOfElection === "active_election_ended"}
      view={view}
      isKeyVoter={isKeyVoter}
    />
  );
  if (!isKeyVoter) return results;
  return (
    <VoterKeyGate electionId={electionId} electionName={electionName}>
      {results}
    </VoterKeyGate>
  );
}

export default Results;
