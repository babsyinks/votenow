import Button from "components/ui/Button";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import { useAxios } from "hooks/useAxios";
import { LogOut } from "lucide-react";
import { flushSync } from "react-dom";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import styles from "./SignOutButton.module.css";

interface SignOutButtonProps {
  /** The colors to use, depending on what is behind the button. */
  variant?: "default" | "on-dark" | "election" | "neumorphic";
}

export default function SignOutButton({
  variant = "default",
}: SignOutButtonProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { triggerRequest } = useAxios();

  const signOut = async (): Promise<void> => {
    await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/auth/signout",
      },
    });
    // Leave the page before clearing authentication. Otherwise a page that needs a signed-in user
    // sends them to sign in, which replaces the home page.
    flushSync(() => navigate("/", { replace: true }));
    dispatch(userNotAuthenticated());
  };

  const classNames = {
    default: styles.button,
    "on-dark": `${styles.button} ${styles.onDark}`,
    election: "bg-slateblue text-white",
    neumorphic: "neumorphic-button",
  };

  return (
    <Button onClick={signOut} className={classNames[variant]}>
      <LogOut aria-hidden="true" />
      Sign Out
    </Button>
  );
}
