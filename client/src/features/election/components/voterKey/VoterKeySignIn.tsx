import Button from "components/ui/Button";
import Paragraph from "components/ui/Paragraph";
import AuthFieldWithIcon from "features/auth/components/AuthFieldWithIcon";
import AuthFormError from "features/auth/components/AuthFormError";
import AuthFrame from "features/auth/components/AuthFrame";
import AuthHeading from "features/auth/components/AuthHeading";
import type { VoterCodes } from "features/election/hooks/useLinkCodes";
import { useAxios } from "hooks/useAxios";
import { LogIn } from "lucide-react";
import { useState, type FormEvent } from "react";

interface VoterKeySignInProps {
  electionId: string;
  electionName: string;
  isFullPage: boolean;
  /** The codes from a personal link, which are filled in already. */
  linkCodes: VoterCodes | null;
  /** Whether someone just finished voting on this device. */
  hasFinished: boolean;
  onSignedIn: () => void;
}

/** Lets a person vote with the Voter ID and Key they were sent. They need no account. */
export default function VoterKeySignIn({
  electionId,
  electionName,
  isFullPage,
  linkCodes,
  hasFinished,
  onSignedIn,
}: VoterKeySignInProps) {
  const [voterId, setVoterId] = useState(linkCodes?.voterId ?? "");
  const [key, setKey] = useState(linkCodes?.key ?? "");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const { error, triggerRequest, clearError } = useAxios();

  const getHint = () => {
    if (hasFinished && !linkCodes) {
      return "You have finished and can close this page. Your votes are saved.";
    }
    return linkCodes
      ? "Your codes are filled in. Continue to see who you can vote for."
      : "Enter the codes from your message or email. You don't need an account.";
  };

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    clearError();
    setIsSigningIn(true);
    const signedIn = await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/voter/signin",
        data: { electionId, voterId, key },
      },
    });
    setIsSigningIn(false);
    if (signedIn) onSignedIn();
  };

  return (
    <AuthFrame isFull={isFullPage}>
      <AuthHeading>{electionName}</AuthHeading>
      <Paragraph className="ta-center">{getHint()}</Paragraph>
      <form onSubmit={signIn} onChange={clearError}>
        <AuthFieldWithIcon
          value={voterId}
          onChange={(event) => setVoterId(event.target.value)}
          placeholder="Voter ID"
          aria-label="Voter ID"
          inputMode="numeric"
          autoComplete="off"
          iconClass="fa-user"
        />
        <AuthFieldWithIcon
          value={key}
          onChange={(event) => setKey(event.target.value)}
          placeholder="Voter Key"
          aria-label="Voter Key"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          iconClass="fa-lock"
        />
        <AuthFormError message={error?.message} />
        <Button
          type="submit"
          className="neumorphic-button mb-1r"
          disabled={isSigningIn || !voterId.trim() || !key.trim()}
          aria-busy={isSigningIn}
        >
          <LogIn aria-hidden="true" />
          {isSigningIn ? "Signing in..." : "Continue"}
        </Button>
      </form>
    </AuthFrame>
  );
}
