import { ArrowRight, ShieldCheck } from "lucide-react";
import { NavLink } from "react-router-dom";

import DashboardCallout from "./DashboardCallout";
import styles from "./DashboardCallout.module.css";

/**
 * Shown only to users who can open the election manager dashboard. They are likely to, so its code
 * is loaded ahead.
 */
export default function DashboardManageElections() {
  return (
    <DashboardCallout
      icon={ShieldCheck}
      label="Election managers only"
      message="Create elections, add candidates and voters, and set voting schedules."
    >
      <NavLink
        to="/election-manager-dashboard"
        prefetch="render"
        className={styles.primary}
      >
        Manage Elections
        <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
      </NavLink>
    </DashboardCallout>
  );
}
