import AdminSidebar from "features/admin/components/AdminSidebar";
import { userIsAdmin } from "features/auth/userAuthSlice";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

import styles from "./AdminLayout.module.css";

/** Puts the admin sidebar beside a page, and sends people who aren't admins to the home page. */
export default function AdminLayout() {
  const isAdmin = useSelector(userIsAdmin);
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <div className={styles.layout}>
      <AdminSidebar />
      <Outlet />
    </div>
  );
}
