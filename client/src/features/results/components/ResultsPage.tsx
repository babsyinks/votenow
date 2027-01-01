import type { AppDispatch } from "app/rootReducer";
import { userAuth } from "features/auth/userAuthSlice";
import RedirectToNotAuthorized from "features/election/components/notAuthorized/RedirectToNotAuthorized";
import VoterKeyGate from "features/election/components/voterKey/VoterKeyGate";
import {
  activeElectionId,
  electionStatus,
  setActiveElectionId,
  setUsesVoterKeys,
} from "features/election/electionSlice";
import useElectionShortLink from "features/election/hooks/useElectionShortLink";
import { fetchThenSetCurrentTimerStatus } from "features/timer/timerSlice";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import ElectionResults, { type ResultsView } from "./ElectionResults";

interface ResultsPageProps {
  /** Which view of the concluded election to show. */
  view: ResultsView;
}

/**
 * Opens an election's results or statistics from its address. Each has a page of its own that only
 * says which to show, because React Router passes no other props on to a page.
 */
export default function ResultsPage({ view }: ResultsPageProps) {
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

  const election = {
    electionId,
    electionName,
    hasEnded: statusOfElection === "active_election_ended",
    view,
  };
  const resultsForKeyVoters = (
    <VoterKeyGate
      electionId={electionId}
      electionName={electionName}
      // There is a header above the form
      isFullPage={false}
    >
      <ElectionResults {...election} isKeyVoter />
    </VoterKeyGate>
  );
  if (needsVoterKey && !userIsAuthenticated) return resultsForKeyVoters;
  return (
    <ElectionResults
      {...election}
      isKeyVoter={false}
      // The election's managers need no key, but everyone else with an account does.
      refusal={
        needsVoterKey ? (
          resultsForKeyVoters
        ) : (
          <RedirectToNotAuthorized electionName={electionName} />
        )
      }
    />
  );
}
