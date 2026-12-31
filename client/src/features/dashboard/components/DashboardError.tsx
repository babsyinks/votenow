import Button from "components/ui/Button";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import { usePending } from "hooks/usePending";
import { LogIn, RotateCw } from "lucide-react";
import { useDispatch } from "react-redux";

import styles from "./DashboardError.module.css";

interface DashboardErrorProps {
  onRetry: () => void | Promise<unknown>;
  /** What couldn't load. */
  subject?: string;
  /** Whether it is all there is on the page, or below a header. */
  isFullPage?: boolean;
}

/** Shown when a page about the user's elections can't load, which includes an expired session. */
export default function DashboardError({
  onRetry,
  subject = "your dashboard",
  isFullPage = true,
}: DashboardErrorProps) {
  const Wrapper = isFullPage ? "main" : "div";
  const { isPending, track } = usePending();
  const dispatch = useDispatch();

  return (
    <Wrapper className={`${styles.error} ${isFullPage ? styles.fullPage : ""}`}>
      <p role="alert">
        We couldn&apos;t load {subject}. Try again, or sign in again if your
        session has expired.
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
    </Wrapper>
  );
}
