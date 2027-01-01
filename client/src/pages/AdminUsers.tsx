import styles from "features/admin/components/users/AdminUsers.module.css";
import UserSearch from "features/admin/components/users/UserSearch";

/** Lets admins find a user and manage their plan, organizations and roles. */
export default function AdminUsers() {
  return (
    <main className={styles.page}>
      <div>
        <h1 className={styles.title}>Manage users</h1>
        <p className={styles.hint}>
          Find a user to change their plan, organizations or roles.
        </p>
      </div>
      <UserSearch />
    </main>
  );
}
