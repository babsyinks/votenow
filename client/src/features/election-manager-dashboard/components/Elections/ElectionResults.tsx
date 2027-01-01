import { LoadStatus } from "features/election-manager-dashboard/components/ElectionManagerDashboard/LoadStatus";
import { getVotedFigure } from "features/election-manager-dashboard/helpers/describeElection";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import type { PositionResult } from "features/election-manager-dashboard/types/electionResult.type";
import { useAxios } from "hooks/useAxios";
import { Users } from "lucide-react";
import { useCallback, useEffect } from "react";

import { ElectionFigure } from "./ElectionFigure";
import { PositionResults } from "./PositionResults";

/** The final vote counts of an election that has ended. */
export const ElectionResults = ({ election }: { election: Election }) => {
  const { response, error, triggerRequest } = useAxios<{
    electionData: PositionResult[];
  }>();

  const loadResults = useCallback(
    () =>
      triggerRequest({
        params: {
          method: "GET",
          url: `/api/v1/election/details?electionId=${encodeURIComponent(election.id)}`,
        },
      }),
    [election.id, triggerRequest],
  );

  useEffect(() => {
    void loadResults();
  }, [loadResults]);

  if (!response) {
    return (
      <LoadStatus
        label="the results"
        hasError={Boolean(error)}
        onRetry={loadResults}
      />
    );
  }
  return (
    <div className="flex flex-col gap-6">
      <ElectionFigure icon={Users} {...getVotedFigure(election)} />
      {response.electionData.length === 0 && (
        <p className="text-muted-foreground">
          This election had no contestants.
        </p>
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        {response.electionData.map((result) => (
          <PositionResults key={result.position} result={result} />
        ))}
      </div>
    </div>
  );
};
