import DashboardError from "features/dashboard/components/DashboardError";
import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect, type ReactNode } from "react";
import { Outlet } from "react-router-dom";

import type {
  ContestantsResponse,
  ElectionContestantsContext,
} from "../types/electionContestantsTypes";

interface ContestantsLoaderProps extends Pick<
  ElectionContestantsContext,
  "electionId" | "electionName" | "shortLink"
> {
  /** Whether the viewer signed in with a Voter ID and Key instead of an account. */
  isKeyVoter: boolean;
  /** Shown instead to people whose account may not see the election. */
  refusal?: ReactNode;
}

/** Loads an election's contestants once, for the list of them and for each of their pages. */
export default function ContestantsLoader({
  isKeyVoter,
  refusal,
  ...election
}: ContestantsLoaderProps) {
  const { electionId } = election;
  const { response, error, triggerRequest } = useAxios<ContestantsResponse>();

  const load = useCallback(
    () =>
      triggerRequest({
        params: {
          method: "GET",
          url: "/api/v1/election/contestants",
          params: { electionId },
        },
      }),
    [electionId, triggerRequest],
  );

  useEffect(() => {
    void load();
  }, [load]);

  if (error && isKeyVoter) return <p role="alert">{error.message}</p>;
  if (error?.code === "NOT_A_VOTER") return <>{refusal}</>;
  if (error) {
    return (
      <DashboardError
        onRetry={load}
        subject="the contestants"
        isFullPage={false}
      />
    );
  }
  if (!response) return <p role="status">Loading contestants...</p>;

  const context: ElectionContestantsContext = { ...election, ...response };
  return <Outlet context={context} />;
}
