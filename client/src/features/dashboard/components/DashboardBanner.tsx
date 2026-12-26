import { Mail } from "lucide-react";
import BrandLogo from "components/ui/BrandLogo";
import SignOutButton from "features/auth/components/SignOutButton";
import type { DashboardUser } from "../types/dashboardTypes";
import styles from "./DashboardBanner.module.css";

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
  user,
  canManageElections,
  activeCount,
}: DashboardBannerProps) {
  const fullName =
    [user.firstname, user.lastname].filter(Boolean).join(" ") || user.username;
  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <header className={styles.banner}>
      <div className={styles.inner}>
        <div className={styles.topBar}>
          <BrandLogo />
          <SignOutButton variant="dashboard" />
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

          <section className={styles.account} aria-label="Your account">
            <div className={styles.avatar} aria-hidden="true">
              {initials}
            </div>
            <div className={styles.accountDetails}>
              <span className={styles.accountLabel}>Your account</span>
              <span className={styles.accountName}>{fullName}</span>
              <span className={styles.email}>
                <Mail size={16} aria-hidden="true" />
                <span>{user.email}</span>
              </span>
              <span className={styles.role}>
                {canManageElections ? "Election manager" : "Voter"}
              </span>
            </div>
          </section>
        </div>
      </div>
    </header>
  );
}
