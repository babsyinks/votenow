import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import UserSearch from "features/admin/components/users/UserSearch";
import styles from "features/admin/components/users/AdminUsers.module.css";
import { userIsAdmin } from "features/auth/userAuthSlice";

/** Lets admins find a user and manage their plan, organizations and roles. */
export default function AdminUsers() {
  const isAdmin = useSelector(userIsAdmin);
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <main className={styles.page}>
      <div>
        <Link to="/admin" className={styles.back}>
          Back to admin
        </Link>
        <h1 className={styles.title}>Manage users</h1>
        <p className={styles.hint}>
          Find a user to change their plan, organizations or roles.
        </p>
      </div>
      <UserSearch />
    </main>
  );
}
