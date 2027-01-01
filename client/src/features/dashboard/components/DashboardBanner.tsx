import BrandLogo from "components/ui/BrandLogo";
import SignOutButton from "features/auth/components/SignOutButton";
import { useState } from "react";

import DashboardAccount from "./DashboardAccount";
import styles from "./DashboardBanner.module.css";
import type { DashboardUser } from "../types/dashboardTypes";

interface DashboardBannerProps {
  user: DashboardUser;
  canManageElections: boolean;
  activeCount: number;
}

const getSummary = (activeCount: number) => {
  if (activeCount === 0) return "No elections are open for voting right now.";
  return `You have ${activeCount} ${
    activeCount === 1 ? "election" : "elections"
  } open for voting.`;
};

export default function DashboardBanner({
  user: loadedUser,
  canManageElections,
  activeCount,
}: DashboardBannerProps) {
  // Kept here so that changes to the profile show up without loading the dashboard again.
  const [user, setUser] = useState(loadedUser);

  return (
    <header className={styles.banner}>
      <div className={styles.inner}>
        <div className={styles.topBar}>
          <BrandLogo />
          <SignOutButton variant="on-dark" />
        </div>

        <div className={styles.intro}>
          <div className={styles.welcome}>
            <h1 className={styles.heading}>
              Welcome back,{" "}
              <span className={styles.name}>
                {user.firstname || user.username}
              </span>
            </h1>
            <p className={styles.summary}>{getSummary(activeCount)}</p>
          </div>

          <DashboardAccount
            user={user}
            canManageElections={canManageElections}
            onUserChange={setUser}
          />
        </div>
      </div>
    </header>
  );
}
