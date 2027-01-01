import ManagedElections from "features/admin/components/elections/ManagedElections";
import styles from "features/admin/components/users/AdminUsers.module.css";

/** Lets admins find elections, rename them, change their settings and delete them. */
export default function AdminElections() {
  return (
    <main className={styles.page}>
      <div>
        <h1 className={styles.title}>Manage elections</h1>
        <p className={styles.hint}>
          Search for an election, or pick one from the list, to rename it,
          change its settings or delete it.
        </p>
      </div>
      <ManagedElections />
    </main>
  );
}
