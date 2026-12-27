import AuthFrame from "features/auth/components/AuthFrame";
import AuthHeading from "features/auth/components/AuthHeading";
import SignUpStartAccountDoesNotExist from "features/auth/components/signup/SignUpStartAccountDoesNotExist";
import SignUpStartAccountExists from "features/auth/components/signup/SignUpStartAccountExists";

export default function SignUpStart() {
  return (
    <AuthFrame>
      <AuthHeading>Create your account</AuthHeading>
      <SignUpStartAccountDoesNotExist />
      <SignUpStartAccountExists />
    </AuthFrame>
  );
}
