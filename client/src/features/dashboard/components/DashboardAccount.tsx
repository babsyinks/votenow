import UserAvatar from "features/user/components/UserAvatar";
import { getFullName } from "features/user/helpers/getFullName";
import { Mail } from "lucide-react";

import styles from "./DashboardAccount.module.css";
import EditProfileDialog from "./EditProfileDialog";
import type { DashboardUser } from "../types/dashboardTypes";

interface DashboardAccountProps {
  user: DashboardUser;
  canManageElections: boolean;
  onUserChange: (user: DashboardUser) => void;
}

/** The user's own details, with a button to change them. */
export default function DashboardAccount({
  user,
  canManageElections,
  onUserChange,
}: DashboardAccountProps) {
  return (
    <section className={styles.account} aria-label="Your account">
      <UserAvatar user={user} className={styles.avatar} />
      <div className={styles.details}>
        <span className={styles.label}>Your account</span>
        <span className={styles.name}>{getFullName(user)}</span>
        <span className={styles.email}>
          <Mail size={16} aria-hidden="true" />
          <span>{user.email}</span>
        </span>
        <div className={styles.actions}>
          <span className={styles.role}>
            {canManageElections ? "Election manager" : "Voter"}
          </span>
          <EditProfileDialog user={user} onSaved={onUserChange} />
        </div>
      </div>
    </section>
  );
}
