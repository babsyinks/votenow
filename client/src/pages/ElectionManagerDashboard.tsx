import FullScreenLoader from "components/loaders/FullScreenLoader";
import { userAuth } from "features/auth/userAuthSlice";
import DashboardError from "features/dashboard/components/DashboardError";
import { ElectionManagerDashboardContent } from "features/election-manager-dashboard/components/ElectionManagerDashboard/ElectionManagerDashboardContent";
import type { ManagementAccess } from "features/election-manager-dashboard/types/managementAccess.type";
import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

/**
 * Opens the election manager dashboard for users on a paid plan and for election managers. Everyone
 * else is sent to their own dashboard.
 */
const ElectionManagerDashboard = () => {
  const isAuthenticated = useSelector(userAuth);
  const { pathname } = useLocation();
  const { response, error, triggerRequest } = useAxios<ManagementAccess>();

  const loadAccess = useCallback(() => {
    void triggerRequest({
      params: { method: "GET", url: "/api/v1/dashboard/management-access" },
    });
  }, [triggerRequest]);

  useEffect(() => {
    if (isAuthenticated) loadAccess();
  }, [isAuthenticated, loadAccess]);

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: pathname }} />;
  }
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
