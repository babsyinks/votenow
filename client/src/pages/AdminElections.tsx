import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import ManagedElections from "features/admin/components/elections/ManagedElections";
import styles from "features/admin/components/users/AdminUsers.module.css";
import { userIsAdmin } from "features/auth/userAuthSlice";

/** Lets admins find elections and delete them. */
export default function AdminElections() {
  const isAdmin = useSelector(userIsAdmin);
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <main className={styles.page}>
      <div>
        <Link to="/admin" className={styles.back}>
          Back to admin
        </Link>
        <h1 className={styles.title}>Delete elections</h1>
        <p className={styles.hint}>
          Search for an election, or pick one from the list.
        </p>
      </div>
      <ManagedElections />
    </main>
  );
}
