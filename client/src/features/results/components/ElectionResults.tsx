import { userNotAuthenticated } from "features/auth/userAuthSlice";
import type { ElectionCategory } from "features/election/types/electionCategoryType";
import ElectionStatistics from "features/results/components/ElectionStatistics";
import ResultsAll from "features/results/components/ResultsAll";
import ResultsNotAvailable from "features/results/components/ResultsNotAvailable";
import ResultsRemoved from "features/results/components/ResultsRemoved";
import { useAxios } from "hooks/useAxios";
import { useEffect, type ReactNode } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

interface ElectionDetailsResponse {
  electionData: ElectionCategory[];
  /** Whether everyone's votes are included, or only the user's own. */
  votesShown: boolean;
}

export type ResultsView = "results" | "statistics";

interface ElectionResultsProps {
  electionId: string;
  hasEnded: boolean;
  view: ResultsView;
  /** Whether the viewer signed in with a Voter ID and Key instead of an account. */
  isKeyVoter: boolean;
  /** Shown instead to people whose account may not see the election. */
  refusal?: ReactNode;
}

/** Loads an election's results and shows them once voting has closed. */
export default function ElectionResults({
  electionId,
  hasEnded,
  view,
  isKeyVoter,
  refusal,
}: ElectionResultsProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { response, error, triggerRequest } =
    useAxios<ElectionDetailsResponse>();
  const isRefused = !isKeyVoter && error?.code === "NOT_A_VOTER";

  useEffect(() => {
    void triggerRequest({
      params: {
        method: "GET",
        url: `/api/v1/election/details?electionId=${encodeURIComponent(electionId)}`,
      },
    });
  }, [electionId, triggerRequest]);

  useEffect(() => {
    if (!error || isKeyVoter || isRefused) return;
    dispatch(userNotAuthenticated());
    navigate("/signin", { replace: true, state: { from: location.pathname } });
  }, [dispatch, error, isKeyVoter, isRefused, location.pathname, navigate]);

  if (isRefused) return <>{refusal}</>;
  if (error && isKeyVoter) return <p role="alert">{error.message}</p>;
  if (!response) return <p role="status">Loading results...</p>;

  // The user's clock can be ahead of the server's, which then still leaves out votes.
  const { electionData, votesShown } = response;
  if (!hasEnded || votesShown === false) return <ResultsNotAvailable />;
  if (electionData.length === 0) return <ResultsRemoved />;
  return view === "statistics" ? (
    <ElectionStatistics result={electionData} />
  ) : (
    <ResultsAll result={electionData} />
  );
}
