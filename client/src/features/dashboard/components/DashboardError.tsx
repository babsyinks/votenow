import Button from "components/ui/Button";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import { usePending } from "hooks/usePending";
import { LogIn, RotateCw } from "lucide-react";
import { useDispatch } from "react-redux";

import styles from "./DashboardError.module.css";

/** Shown when the dashboard can't load, which includes an expired session. */
export default function DashboardError({
  onRetry,
}: {
  onRetry: () => void | Promise<unknown>;
}) {
  const { isPending, track } = usePending();
  const dispatch = useDispatch();

  return (
    <main className={styles.error}>
      <p role="alert">
        We couldn&apos;t load your dashboard. Try again, or sign in again if
        your session has expired.
      </p>
      <div className={styles.actions}>
        <Button
          className="primary-btn"
          onClick={() => void track(onRetry())}
          disabled={isPending}
          aria-busy={isPending}
        >
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
        <Button
          className="secondary-btn"
          onClick={() => dispatch(userNotAuthenticated())}
        >
          <LogIn aria-hidden="true" />
          Sign in again
        </Button>
      </div>
    </main>
  );
}
