import { usePending } from "hooks/usePending";
import { UserPlus, X } from "lucide-react";
import { useState } from "react";

import styles from "./AdminUsers.module.css";
import OrganizationPicker, {
  type PickedOrganization,
} from "./OrganizationPicker";
import { ROLE_LABELS } from "../../helpers/managedUserLabels";
import type {
  ManagedUserOrganization,
  OrganizationRole,
  SetOrganizationRole,
} from "../../types/managedUserTypes";

interface AddUserToOrganizationProps {
  memberships: ManagedUserOrganization[];
  isSaving: boolean;
  onSetRole: SetOrganizationRole;
}

export default function AddUserToOrganization({
  memberships,
  isSaving,
  onSetRole,
}: AddUserToOrganizationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [picked, setPicked] = useState<PickedOrganization | null>(null);
  const [role, setRole] = useState<OrganizationRole>("user");
  const { isPending, track } = usePending();

  const close = () => {
    setIsOpen(false);
    setPicked(null);
    setRole("user");
  };

  const add = async () => {
    if (picked && (await track(onSetRole(picked, role)))) close();
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className={`${styles.secondary} ${styles.start}`}
        onClick={() => setIsOpen(true)}
      >
        <UserPlus size={18} aria-hidden="true" />
        Add to an organization
      </button>
    );
  }

  return (
    <section className={styles.add} aria-label="Add to an organization">
      <OrganizationPicker
        picked={picked}
        memberOf={memberships.map(({ organizationId }) => organizationId)}
        onPick={setPicked}
      />
      <div className={styles.search}>
        <label className={styles.field}>
          Role
          <select
            value={role}
            onChange={(event) =>
              setRole(event.target.value as OrganizationRole)
            }
            className={styles.input}
          >
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={styles.primary}
          disabled={!picked || isSaving}
          aria-busy={isPending}
          onClick={() => void add()}
        >
          <UserPlus size={18} aria-hidden="true" />
          Add to organization
        </button>
        <button type="button" className={styles.secondary} onClick={close}>
          <X size={18} aria-hidden="true" />
          Cancel
        </button>
      </div>
    </section>
  );
}
