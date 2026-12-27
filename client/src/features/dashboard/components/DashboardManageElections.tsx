import { ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import DashboardCallout from "./DashboardCallout";
import styles from "./DashboardCallout.module.css";

/** Shown only to users who can open the election manager dashboard. */
export default function DashboardManageElections() {
  return (
    <DashboardCallout
      icon={ShieldCheck}
      label="Election managers only"
      message="Create elections, add candidates and voters, and set voting schedules."
    >
      <Link to="/election-manager-dashboard" className={styles.primary}>
        Manage Elections
        <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
      </Link>
    </DashboardCallout>
  );
}
