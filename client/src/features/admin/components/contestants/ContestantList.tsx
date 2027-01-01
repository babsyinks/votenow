import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import { ContestantAvatar } from "features/election-manager-dashboard/components/Elections/ContestantAvatar";
import { warnAboutContestant } from "features/election-manager-dashboard/helpers/deletionWarnings";
import type { StandingContestant } from "features/election-manager-dashboard/types/election.type";
import { Pencil, Trash2 } from "lucide-react";

import managedStyles from "../managed/Managed.module.css";
import styles from "../users/AdminUsers.module.css";

interface ContestantListProps {
  contestants: StandingContestant[];
  /** Whether voting has closed, so nobody can be edited or deleted any more. */
  isConcluded: boolean;
  isSaving: boolean;
  onEdit: (contestant: StandingContestant) => void;
  onDelete: (contestant: StandingContestant) => void | Promise<unknown>;
}

/** Lists the chosen election's contestants, with buttons to edit and delete them. */
export default function ContestantList({
  contestants,
  isConcluded,
  isSaving,
  onEdit,
  onDelete,
}: ContestantListProps) {
  const isDisabled = isConcluded || isSaving;

  return (
    <section aria-labelledby="contestants-title">
      <h2 id="contestants-title" className={styles.subtitle}>
        Contestants in this election
      </h2>
      {isConcluded && (
        <p className={styles.hint}>
          Voting has closed, so they can&apos;t be edited or deleted.
        </p>
      )}
      <ul className={styles.rows}>
        {contestants.map((contestant) => {
          const { contestant_id, firstname, surname, position } = contestant;
          const name = `${firstname} ${surname}`;
          return (
            <li key={contestant_id} className={styles.row}>
              <ContestantAvatar contestant={contestant} />
              <div className={styles.organization}>
                {name}
                <p className={styles.hint}>{position}</p>
              </div>
              <div className={managedStyles.actions}>
                <button
                  type="button"
                  className={styles.secondary}
                  disabled={isDisabled}
                  aria-label={`Edit ${name}`}
                  onClick={() => onEdit(contestant)}
                >
                  <Pencil size={18} aria-hidden="true" />
                  Edit
                </button>
                <DeleteDialog
                  trigger={
                    <button
                      type="button"
                      className={managedStyles.danger}
                      disabled={isDisabled}
                      aria-label={`Delete ${name}`}
                    >
                      <Trash2 size={18} aria-hidden="true" />
                      Delete
                    </button>
                  }
                  {...warnAboutContestant(name, position)}
                  onConfirm={() => onDelete(contestant)}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
