import { useUpdateManagedUser } from "../../hooks/useUpdateManagedUser";
import type { ManagedUser } from "../../types/managedUserTypes";
import AddUserToOrganization from "./AddUserToOrganization";
import UserOrganizationList from "./UserOrganizationList";
import UserPlan from "./UserPlan";
import styles from "./AdminUsers.module.css";

interface UserCardProps {
  user: ManagedUser;
  onUserChange: (user: ManagedUser) => void;
}

export default function UserCard({ user, onUserChange }: UserCardProps) {
  const { isSaving, errorMessage, successMessage, ...actions } =
    useUpdateManagedUser(user.userId, onUserChange);
  const fullName = `${user.firstname} ${user.lastname}`.trim() || user.username;

  return (
    <article className={styles.card} aria-label={fullName}>
      <div className={styles.cardHeader}>
        <div className={styles.identity}>
          <h2 className={styles.name}>{fullName}</h2>
          <p className={styles.hint}>{user.email}</p>
        </div>
        <UserPlan
          key={user.plan}
          plan={user.plan}
          isSaving={isSaving}
          onChangePlan={actions.changePlan}
        />
      </div>
      {errorMessage && (
        <p role="alert" className={styles.error}>
          {errorMessage}
        </p>
      )}
      <p role="status" className={styles.success}>
        {successMessage}
      </p>
      <UserOrganizationList
        organizations={user.organizations}
        isSaving={isSaving}
        onSetRole={actions.setOrganizationRole}
      />
      <AddUserToOrganization
        memberships={user.organizations}
        isSaving={isSaving}
        onSetRole={actions.setOrganizationRole}
      />
    </article>
  );
}
