import type { AppDispatch } from "app/rootReducer";
import { userAuth, userNotAuthenticated } from "features/auth/userAuthSlice";
import {
  activeElectionId,
  electionStatus,
  setActiveElectionId,
} from "features/election/electionSlice";
import useElectionShortLink from "features/election/hooks/useElectionShortLink";
import type { ElectionCategory } from "features/election/types/electionCategoryType";
import ElectionStatistics from "features/results/components/ElectionStatistics";
import ResultsAll from "features/results/components/ResultsAll";
import ResultsNotAvailable from "features/results/components/ResultsNotAvailable";
import ResultsRemoved from "features/results/components/ResultsRemoved";
import { fetchThenSetCurrentTimerStatus } from "features/timer/timerSlice";
import { useAxios } from "hooks/useAxios";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

interface ElectionDetailsResponse {
  electionData: ElectionCategory[];
  /** Whether everyone's votes are included, or only the user's own. */
  votesShown: boolean;
}

interface ResultsProps {
  /** Which view of the concluded election to show. */
  view?: "results" | "statistics";
}

function Results({ view = "results" }: ResultsProps) {
  const [result, setResult] = useState<ElectionCategory[]>([]);
  const [resultsLoaded, setResultsLoaded] = useState(false);
  const [timerLoadedForElection, setTimerLoadedForElection] = useState<
    string | null
  >(null);
  const [timerLoadErrorForElection, setTimerLoadErrorForElection] = useState<
    string | null
  >(null);
  const { response, triggerRequest, error } =
    useAxios<ElectionDetailsResponse>();
  const statusOfElection = useSelector(electionStatus);
  const currentElectionId = useSelector(activeElectionId);
  const dispatch = useDispatch<AppDispatch>();
  const userIsAuthenticated = useSelector(userAuth);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    shortLink,
    electionId,
    isLoading,
    error: shortLinkError,
  } = useElectionShortLink();
  const selectedElectionId = shortLink ? electionId : undefined;

  useEffect(() => {
    if (!userIsAuthenticated) {
      navigate("/signin", {
        replace: true,
        state: { from: location.pathname },
      });
    }
  }, [location.pathname, navigate, userIsAuthenticated]);

  useEffect(() => {
    if (!shortLink) {
      dispatch(setActiveElectionId(null));
      return;
    }
    if (!selectedElectionId) return;

    let isCurrentRequest = true;
    const timerRequestKey = selectedElectionId;
    setTimerLoadedForElection(null);
    setTimerLoadErrorForElection(null);
    dispatch(setActiveElectionId(selectedElectionId));
    dispatch(fetchThenSetCurrentTimerStatus(selectedElectionId))
      .unwrap()
      .then(() => {
        if (isCurrentRequest) setTimerLoadedForElection(timerRequestKey);
      })
      .catch(() => {
        if (isCurrentRequest) {
          setTimerLoadErrorForElection(timerRequestKey);
          setTimerLoadedForElection(null);
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [dispatch, selectedElectionId, shortLink]);

  useEffect(() => {
    if (!userIsAuthenticated || !shortLink || !selectedElectionId) return;

    setResultsLoaded(false);
    const url = `/api/v1/election/details?electionId=${encodeURIComponent(
      selectedElectionId,
    )}`;
    void triggerRequest({
      params: {
        method: "GET",
        url,
      },
    });
  }, [selectedElectionId, shortLink, triggerRequest, userIsAuthenticated]);

  useEffect(() => {
    if (response) {
      setResult(response.electionData);
      setResultsLoaded(true);
    }
  }, [response]);

  useEffect(() => {
    if (error) {
      dispatch(userNotAuthenticated());
      navigate("/signin", {
        replace: true,
        state: { from: location.pathname },
      });
    }
  }, [dispatch, error, location.pathname, navigate]);

  if (!shortLink) {
    return <p>Open this election using its election-specific results link.</p>;
  }
  if (isLoading) return <p role="status">Loading election...</p>;
  if (shortLinkError) {
    return (
      <p role="alert">{shortLinkError.message || "Election link not found."}</p>
    );
  }
  if (!selectedElectionId) {
    return <p role="alert">Election link not found.</p>;
  }
  if (timerLoadErrorForElection === selectedElectionId) {
    return <p role="alert">Unable to load this election&apos;s timer.</p>;
  }
  if (
    !resultsLoaded ||
    timerLoadedForElection !== selectedElectionId ||
    currentElectionId !== selectedElectionId
  ) {
    return <p role="status">Loading results...</p>;
  }

  // The user's clock can be ahead of the server's, which then still leaves out votes.
  const resultsAreHidden = response?.votesShown === false;
  if (statusOfElection === "active_election_ended" && !resultsAreHidden) {
    if (result.length === 0) return <ResultsRemoved />;
    return view === "statistics" ? (
      <ElectionStatistics result={result} />
    ) : (
      <ResultsAll result={result} />
    );
  }

  return <ResultsNotAvailable />;
}

export default Results;
