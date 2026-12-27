import SignOutButton from "features/auth/components/SignOutButton";
import { userAuth } from "features/auth/userAuthSlice";
import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";

import styles from "./AuthenticatedPageLayout.module.css";

export default function AuthenticatedPageLayout() {
  const isAuthenticated = useSelector(userAuth);

  return (
    <>
      {isAuthenticated && (
        <header className={styles.header}>
          <SignOutButton />
        </header>
      )}
      <Outlet />
    </>
  );
}
