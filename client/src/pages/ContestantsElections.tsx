import RedirectToSignIn from "features/auth/components/RedirectToSignIn";
import { userAuth } from "features/auth/userAuthSlice";
import ElectionDials from "features/contestants/components/ElectionDials";
import DashboardError from "features/dashboard/components/DashboardError";
import type { DashboardResponse } from "features/dashboard/types/dashboardTypes";
import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";

/** Lists the user's elections, with links to the profiles of their contestants. */
export default function ContestantsElections() {
  const isAuthenticated = useSelector(userAuth);
  const { response, error, triggerRequest } = useAxios<DashboardResponse>();

  const loadElections = useCallback(
    () =>
      triggerRequest({ params: { method: "GET", url: "/api/v1/dashboard" } }),
    [triggerRequest],
  );

  useEffect(() => {
    if (isAuthenticated) void loadElections();
  }, [isAuthenticated, loadElections]);

  if (!isAuthenticated) return <RedirectToSignIn />;
  if (error) {
    return (
      <DashboardError
        onRetry={loadElections}
        subject="your elections"
        isFullPage={false}
      />
    );
  }
  if (!response) return <p role="status">Loading elections...</p>;
  return <ElectionDials elections={response.elections} />;
}
