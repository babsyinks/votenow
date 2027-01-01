import ManagedOrganizations from "features/admin/components/organizations/ManagedOrganizations";
import styles from "features/admin/components/users/AdminUsers.module.css";

/** Lets admins find organizations, rename them and delete them. */
export default function AdminOrganizations() {
  return (
    <main className={styles.page}>
      <div>
        <h1 className={styles.title}>Manage organizations</h1>
        <p className={styles.hint}>
          Search for an organization, or pick one from the list, to rename or
          delete it.
        </p>
      </div>
      <ManagedOrganizations />
    </main>
  );
}
