import Button from "components/ui/Button";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { UserRoundCog } from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import styles from "./ElectionNotAuthorized.module.css";

/** Signs the user out, then lets them sign in with another account and go back to a page. */
export default function SwitchAccountButton({
  returnTo,
}: {
  returnTo?: string;
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { triggerRequest } = useAxios();
  const { isPending, track } = usePending();

  const switchAccount = async () => {
    await triggerRequest({
      params: { method: "POST", url: "/api/v1/auth/signout" },
    });
    dispatch(userNotAuthenticated());
    await navigate("/signin", { state: { from: returnTo } });
  };

  return (
    <Button
      className={styles.switchAccount}
      onClick={() => void track(switchAccount())}
      disabled={isPending}
      aria-busy={isPending}
    >
      <UserRoundCog aria-hidden="true" />
      Use another account
    </Button>
  );
}
