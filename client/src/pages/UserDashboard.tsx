import FullScreenLoader from "components/loaders/FullScreenLoader";
import { userAuth, userIsAdmin } from "features/auth/userAuthSlice";
import DashboardContent from "features/dashboard/components/DashboardContent";
import DashboardError from "features/dashboard/components/DashboardError";
import type { DashboardResponse } from "features/dashboard/types/dashboardTypes";
import { useAxios } from "hooks/useAxios";
import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

/** The page users land on after signing in. Admins are sent to the admin page instead. */
export default function UserDashboard() {
  const isAuthenticated = useSelector(userAuth);
  const isAdmin = useSelector(userIsAdmin);
  const { pathname } = useLocation();
  const { response, error, triggerRequest } = useAxios<DashboardResponse>();
  const canLoad = isAuthenticated && !isAdmin;

  const loadDashboard = useCallback(() => {
    void triggerRequest({
      params: { method: "GET", url: "/api/v1/dashboard" },
    });
  }, [triggerRequest]);

  useEffect(() => {
    if (canLoad) loadDashboard();
  }, [canLoad, loadDashboard]);

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: pathname }} />;
  }
  if (isAdmin) return <Navigate to="/admin" replace />;
  if (error) return <DashboardError onRetry={loadDashboard} />;
  if (!response) return <FullScreenLoader />;
  return <DashboardContent {...response} />;
}
