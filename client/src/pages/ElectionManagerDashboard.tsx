import FullScreenLoader from "components/loaders/FullScreenLoader";
import RedirectToSignIn from "features/auth/components/RedirectToSignIn";
import { userAuth } from "features/auth/userAuthSlice";
import DashboardError from "features/dashboard/components/DashboardError";
import { ElectionManagerDashboardContent } from "features/election-manager-dashboard/components/ElectionManagerDashboard/ElectionManagerDashboardContent";
import type { ManagementAccess } from "features/election-manager-dashboard/types/managementAccess.type";
import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

/**
 * Opens the election manager dashboard for users on a paid plan and for election managers. Everyone
 * else is sent to their own dashboard.
 */
const ElectionManagerDashboard = () => {
  const isAuthenticated = useSelector(userAuth);
  const { response, error, triggerRequest } = useAxios<ManagementAccess>();

  const loadAccess = useCallback(
    () =>
      triggerRequest({
        params: { method: "GET", url: "/api/v1/dashboard/management-access" },
      }),
    [triggerRequest],
  );

  useEffect(() => {
    if (isAuthenticated) void loadAccess();
  }, [isAuthenticated, loadAccess]);

  if (!isAuthenticated) return <RedirectToSignIn />;
  if (error) return <DashboardError onRetry={loadAccess} />;
  if (!response) return <FullScreenLoader />;
  if (!response.canManageElections) return <Navigate to="/dashboard" replace />;
  return (
    <ElectionManagerDashboardContent
      manager={response.user}
      canCreateOrganizations={response.canCreateOrganizations}
    />
  );
};

export default ElectionManagerDashboard;
