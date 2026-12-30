import { usePending } from "hooks/usePending";
import { ArrowDown, ArrowUp } from "lucide-react";

import styles from "./AdminUsers.module.css";
import { ROLE_LABELS } from "../../helpers/managedUserLabels";
import type {
  ManagedUserOrganization,
  SetOrganizationRole,
} from "../../types/managedUserTypes";

interface UserOrganizationProps {
  organization: ManagedUserOrganization;
  isSaving: boolean;
  onSetRole: SetOrganizationRole;
}

function UserOrganization({
  organization,
  isSaving,
  onSetRole,
}: UserOrganizationProps) {
  const { isPending, track } = usePending();
  const { name, role } = organization;
  const isManager = role === "election-manager";
  const action = isManager ? "Demote to user" : "Promote to election manager";
  const ActionIcon = isManager ? ArrowDown : ArrowUp;

  return (
    <li className={styles.row}>
      <span className={styles.organization}>{name}</span>
      <span className={isManager ? styles.managerTag : styles.tag}>
        {ROLE_LABELS[role]}
      </span>
      <button
        type="button"
        className={styles.secondary}
        aria-label={`${action} in ${name}`}
        disabled={isSaving}
        aria-busy={isPending}
        onClick={() =>
          void track(
            onSetRole(organization, isManager ? "user" : "election-manager"),
          )
        }
      >
        <ActionIcon size={18} aria-hidden="true" />
        {action}
      </button>
    </li>
  );
}

interface UserOrganizationListProps extends Omit<
  UserOrganizationProps,
  "organization"
> {
  organizations: ManagedUserOrganization[];
}

/** Lists a user's organizations with a button to promote or demote them in each one. */
export default function UserOrganizationList({
  organizations,
  ...rowProps
}: UserOrganizationListProps) {
  return (
    <section>
      <h3 className={styles.subtitle}>Organizations</h3>
      {organizations.length === 0 && (
        <p className={styles.hint}>Not part of any organization yet.</p>
      )}
      <ul className={styles.rows}>
        {organizations.map((organization) => (
          <UserOrganization
            key={organization.organizationId}
            organization={organization}
            {...rowProps}
          />
        ))}
      </ul>
    </section>
  );
}
