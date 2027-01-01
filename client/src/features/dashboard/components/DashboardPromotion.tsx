import { ArrowRight, CalendarDays, Rocket } from "lucide-react";

import DashboardCallout from "./DashboardCallout";
import styles from "./DashboardCallout.module.css";

/**
 * Invites users who don't manage elections to run their own.
 */
export default function DashboardPromotion() {
  // TODO: link these buttons once the demo and pricing pages exist.
  return (
    <DashboardCallout
      icon={Rocket}
      label="Run your own election"
      message="Bring secure online voting to your school, club or organization with VoteNow."
    >
      <button type="button" className={styles.primary}>
        <CalendarDays size={20} aria-hidden="true" />
        Book a demo
      </button>
      <button type="button" className={styles.secondary}>
        See pricing
        <ArrowRight size={20} aria-hidden="true" />
      </button>
    </DashboardCallout>
  );
}
