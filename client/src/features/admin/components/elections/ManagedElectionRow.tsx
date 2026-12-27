import { ElectionStatusBadge } from "features/election-manager-dashboard/components/Elections/ElectionStatusBadge";
import { DISPLAY_STATUSES } from "features/election-manager-dashboard/helpers/toElections";
import { Trash2 } from "lucide-react";

import DeleteDialog from "./DeleteDialog";
import styles from "./ManagedElections.module.css";
import type { ManagedElection } from "../../types/managedElectionTypes";
import userStyles from "../users/AdminUsers.module.css";

interface ManagedElectionRowProps {
  election: ManagedElection;
  isDeleting: boolean;
  onDelete: (election: ManagedElection) => void;
}

export default function ManagedElectionRow({
  election,
  isDeleting,
  onDelete,
}: ManagedElectionRowProps) {
  const { name, organizationName, status } = election;
  const warning =
    status === "active_election_live" ? "People are voting in it now. " : "";

  return (
    <li className={userStyles.row}>
      <div className={userStyles.organization}>
        {name}
        <p className={userStyles.hint}>{organizationName}</p>
      </div>
      <div className={styles.actions}>
        <ElectionStatusBadge status={DISPLAY_STATUSES[status]} />
        <DeleteDialog
          trigger={
            <button
              type="button"
              className={styles.danger}
              disabled={isDeleting}
              aria-label={`Delete ${name}`}
            >
              <Trash2 size={18} aria-hidden="true" />
              Delete
            </button>
          }
          question={`Are you sure you want to delete ${name}? This cannot be undone!`}
          details={`${warning}Its votes, results, contestants, dates and voter list will be deleted too.`}
          confirmLabel="Delete election"
          onConfirm={() => onDelete(election)}
        />
      </div>
    </li>
  );
}
