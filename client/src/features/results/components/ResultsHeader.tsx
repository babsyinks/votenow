import BrandLogo from "components/ui/BrandLogo";
import SignOutButton from "features/auth/components/SignOutButton";
import useStatusOfElectionRedirect from "features/auth/hooks/useStatusOfElectionRedirect";
import { userAuth, userIsAdmin } from "features/auth/userAuthSlice";
import type { ManagementAccess } from "features/election-manager-dashboard/types/managementAccess.type";
import { useAxios } from "hooks/useAxios";
import { LayoutDashboard, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { NavLink } from "react-router-dom";

import styles from "./ResultsHeader.module.css";

/**
 * Leads back to the homepage and, for people with an account, to their dashboards. Voters who
 * signed in with a Voter ID and Key have neither a dashboard nor anything to sign out of here.
 */
export default function ResultsHeader() {
  const isAuthenticated = useSelector(userAuth);
  const isAdmin = useSelector(userIsAdmin);
  const dashboardPath = useStatusOfElectionRedirect();
  const { response: access, triggerRequest } = useAxios<ManagementAccess>();

  useEffect(() => {
    if (!isAuthenticated) return;
    void triggerRequest({
      params: { method: "GET", url: "/api/v1/dashboard/management-access" },
    });
  }, [isAuthenticated, triggerRequest]);

  return (
    <header className={styles.header}>
      <BrandLogo onLight />
      {isAuthenticated && (
        <nav aria-label="Your account" className={styles.links}>
          <NavLink to={dashboardPath} className={styles.link}>
            <LayoutDashboard size={18} aria-hidden="true" />
            <span className={styles.label}>
              {isAdmin ? "Admin Dashboard" : "My Dashboard"}
            </span>
          </NavLink>
          {access?.canManageElections && (
            <NavLink to="/election-manager-dashboard" className={styles.link}>
              <ShieldCheck size={18} aria-hidden="true" />
              <span className={styles.label}>Manage Elections</span>
            </NavLink>
          )}
          <div>
            <SignOutButton variant="neumorphic" />
          </div>
        </nav>
      )}
    </header>
  );
}
