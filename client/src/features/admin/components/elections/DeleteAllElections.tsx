import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import { Trash2 } from "lucide-react";

import styles from "../managed/Managed.module.css";
import userStyles from "../users/AdminUsers.module.css";

interface DeleteAllElectionsProps {
  isDeleting: boolean;
  onDeleteAll: () => void | Promise<unknown>;
}

export default function DeleteAllElections({
  isDeleting,
  onDeleteAll,
}: DeleteAllElectionsProps) {
  return (
    <section className={styles.dangerZone} aria-labelledby="delete-all-title">
      <div className={styles.dangerText}>
        <h2 id="delete-all-title" className={userStyles.subtitle}>
          Delete all elections
        </h2>
        <p className={userStyles.hint}>
          Removes every election of every organization, whatever you searched
          for above.
        </p>
      </div>
      <DeleteDialog
        trigger={
          <button type="button" className={styles.danger} disabled={isDeleting}>
            <Trash2 size={18} aria-hidden="true" />
            Delete all elections
          </button>
        }
        question="Are you sure you want to delete all elections? This cannot be undone!"
        details="Every organization will lose its elections, with their votes, results, positions, contestants, dates and voter lists. Users and organizations are kept."
        confirmLabel="Delete all elections"
        onConfirm={onDeleteAll}
      />
    </section>
  );
}
