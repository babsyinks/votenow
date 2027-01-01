import { persistor } from "app/rootReducer";
import Button from "components/ui/Button";
import { useAxios } from "hooks/useAxios";
import { LogOut } from "lucide-react";
import { useState } from "react";

import styles from "./SignOutButton.module.css";

interface SignOutButtonProps {
  /** The colors to use, depending on what is behind the button. */
  variant?: "default" | "on-dark" | "election" | "neumorphic";
}

export default function SignOutButton({
  variant = "default",
}: SignOutButtonProps) {
  const { triggerRequest } = useAxios();
  // It stays so until the home page replaces this one
  const [isSigningOut, setIsSigningOut] = useState(false);

  const signOut = async (): Promise<void> => {
    setIsSigningOut(true);
    await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/auth/signout",
      },
    });
    // Forget what is saved about the user, and load the home page from scratch to clear the rest.
    // Changing the state here instead would make pages that need a user send them to sign in.
    persistor.pause();
    await persistor.flush();
    await persistor.purge();
    window.location.replace("/");
  };

  const classNames = {
    default: styles.button,
    "on-dark": `${styles.button} ${styles.onDark}`,
    election: "bg-slateblue text-white",
    neumorphic: "neumorphic-button",
  };

  return (
    <Button
      onClick={signOut}
      className={classNames[variant]}
      disabled={isSigningOut}
      aria-busy={isSigningOut}
    >
      <LogOut aria-hidden="true" />
      Sign Out
    </Button>
  );
}
