import FormError from "components/ui/FormError";
import Hr from "components/ui/Hr";
import AuthFrame from "features/auth/components/AuthFrame";
import AuthHeading from "features/auth/components/AuthHeading";
import SignInAccountDoesNotExist from "features/auth/components/signIn/SignInAccountDoesNotExist";
import SignInForm from "features/auth/components/signIn/SignInForm";
import SocialButtons from "features/auth/components/socials/SocialButtons";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import useWindowSize from "hooks/useWindowSize";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

export default function SignIn() {
  const dispatch = useDispatch();
  // Google, Facebook and GitHub send people back here with the reason when signing in fails.
  const socialError =
    new URLSearchParams(window.location.search).get("error") ?? "";
  const { height } = useWindowSize();
  const mb = height < 650 ? "mb-1p5r" : "";
  useEffect(() => {
    if (socialError) {
      dispatch(userNotAuthenticated());
    }
  }, [socialError, dispatch]);

  return (
    <AuthFrame className={mb}>
      <AuthHeading>Sign in</AuthHeading>
      <SignInForm />
      <Hr className="neumorphic-hr-line" />
      <FormError message={socialError} className="mb-1r" />
      <SocialButtons />
      <SignInAccountDoesNotExist />
    </AuthFrame>
  );
}
