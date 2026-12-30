import { userNotAuthenticated } from "features/auth/userAuthSlice";
import type { ElectionCategory } from "features/election/types/electionCategoryType";
import ElectionStatistics from "features/results/components/ElectionStatistics";
import ResultsAll from "features/results/components/ResultsAll";
import ResultsNotAvailable from "features/results/components/ResultsNotAvailable";
import ResultsRemoved from "features/results/components/ResultsRemoved";
import type { VotingRecord } from "features/results/types/votingRecord.type";
import { useAxios } from "hooks/useAxios";
import { useEffect, type ReactNode } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

interface ResultsResponse {
  electionData: ElectionCategory[];
  /** Whether everyone's votes are included, or only the user's own. */
  votesShown: boolean;
  /** Only sent with the statistics, once voting has closed. */
  voting?: VotingRecord | null;
}

export type ResultsView = "results" | "statistics";

interface ElectionResultsProps {
  electionId: string;
  electionName: string;
  hasEnded: boolean;
  view: ResultsView;
  /** Whether the viewer signed in with a Voter ID and Key instead of an account. */
  isKeyVoter: boolean;
  /** Shown instead to people whose account may not see the election. */
  refusal?: ReactNode;
}

/** Loads an election's results or statistics and shows them once voting has closed. */
export default function ElectionResults({
  electionId,
  electionName,
  hasEnded,
  view,
  isKeyVoter,
  refusal,
}: ElectionResultsProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { response, error, triggerRequest } = useAxios<ResultsResponse>();
  const source = view === "statistics" ? "statistics" : "details";
  const isRefused = !isKeyVoter && error?.code === "NOT_A_VOTER";

  useEffect(() => {
    void triggerRequest({
      params: {
        method: "GET",
        url: `/api/v1/election/${source}?electionId=${encodeURIComponent(electionId)}`,
      },
    });
  }, [electionId, source, triggerRequest]);

  useEffect(() => {
    if (!error || isKeyVoter || isRefused) return;
    dispatch(userNotAuthenticated());
    navigate("/signin", { replace: true, state: { from: location.pathname } });
  }, [dispatch, error, isKeyVoter, isRefused, location.pathname, navigate]);

  if (isRefused) return <>{refusal}</>;
  if (error && isKeyVoter) return <p role="alert">{error.message}</p>;
  if (!response) return <p role="status">Loading results...</p>;

  // The user's clock can be ahead of the server's, which then still leaves out votes.
  const { electionData, votesShown, voting } = response;
  if (!hasEnded || votesShown === false) return <ResultsNotAvailable />;
  if (electionData.length === 0) return <ResultsRemoved />;
  if (view === "results") {
    return <ResultsAll electionName={electionName} result={electionData} />;
  }
  if (!voting) return <ResultsNotAvailable />;
  return (
    <ElectionStatistics
      electionName={electionName}
      result={electionData}
      voting={voting}
    />
  );
}
