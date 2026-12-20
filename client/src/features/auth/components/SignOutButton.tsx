import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Button from "components/ui/Button";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import { useAxios } from "hooks/useAxios";
import styles from "./SignOutButton.module.css";

interface SignOutButtonProps {
  variant?: "default" | "on-dark" | "election";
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
    dispatch(userNotAuthenticated());
    navigate("/", { replace: true });
  };

  const className =
    variant === "election"
      ? "bg-slateblue text-white border-rounded-5 p-10p"
      : `${styles.button} ${variant === "on-dark" ? styles.onDark : ""}`;

  return (
    <Button onClick={signOut} className={className}>
      Sign Out
    </Button>
  );
}
