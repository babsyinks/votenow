import { format } from "date-fns";
import { LoadStatus } from "features/election-manager-dashboard/components/ElectionManagerDashboard/LoadStatus";
import { KEY_VOTERS_URL } from "features/election-manager-dashboard/helpers/keyDelivery";
import type { KeyEvent } from "features/election-manager-dashboard/types/keyVoter.type";
import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect } from "react";

export const KeyHistory = ({ electionId }: { electionId: string }) => {
  const { response, error, triggerRequest } = useAxios<{
    history: KeyEvent[];
  }>();

  const load = useCallback(
    () =>
      triggerRequest({
        params: {
          method: "GET",
          url: `${KEY_VOTERS_URL}/history?electionId=${encodeURIComponent(electionId)}`,
        },
      }),
    [electionId, triggerRequest],
  );

  useEffect(() => {
    void load();
  }, [load]);

  if (!response) {
    return (
      <LoadStatus
        label="the history"
        hasError={Boolean(error)}
        onRetry={load}
      />
    );
  }
  if (response.history.length === 0) return <p>Nothing has happened yet.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {response.history.map(({ id, who, description, date }) => (
        <li key={id} className="break-words">
          <strong>{who}</strong> {description}
          <p className="text-sm text-muted-foreground">
            {format(new Date(date), "d MMM yyyy 'at' h:mm aaa")}
          </p>
        </li>
      ))}
    </ul>
  );
};
