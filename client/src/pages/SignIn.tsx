import Hr from "components/ui/Hr";
import ToastMessage from "components/ui/ToastMessage";
import AuthFrame from "features/auth/components/AuthFrame";
import AuthHeading from "features/auth/components/AuthHeading";
import SignInAccountDoesNotExist from "features/auth/components/signIn/SignInAccountDoesNotExist";
import SignInForm from "features/auth/components/signIn/SignInForm";
import SocialButtons from "features/auth/components/socials/SocialButtons";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import { useToastMessage } from "hooks/useToastMessage";
import useWindowSize from "hooks/useWindowSize";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

export default function SignIn() {
  const { toast, triggerFailureToast, toastDetailsSet } = useToastMessage();
  const dispatch = useDispatch();
  const error = new URLSearchParams(window.location.search).get("error");
  const { height } = useWindowSize();
  const mb = height < 650 ? "mb-1p5r" : "";
  useEffect(() => {
    if (error) {
      dispatch(userNotAuthenticated());
      triggerFailureToast(error);
    }
  }, [error, dispatch, triggerFailureToast]);

  return (
    <AuthFrame className={mb}>
      {toastDetailsSet() && <ToastMessage toast={toast} />}
      <AuthHeading>Sign in</AuthHeading>
      <SignInForm />
      <Hr className="neumorphic-hr-line" />
      <SocialButtons />
      <SignInAccountDoesNotExist />
    </AuthFrame>
  );
}
