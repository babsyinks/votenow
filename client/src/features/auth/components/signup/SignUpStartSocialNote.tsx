import AuthAlternativeAccessMeans from "../AuthAlternativeAccessMeans";

/**
 * This component lets the user know that they don't have to fill in the sign up form if they
 * use Google, Facebook or GitHub. Signing in with one of them creates their account.
 */
export default function SignUpStartSocialNote() {
  return (
    <AuthAlternativeAccessMeans
      question="Have a Google, Facebook or GitHub account? You can skip this form and"
      btnLabel="sign in with it"
      route="/signin"
    />
  );
}
