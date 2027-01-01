import { setVoterSession, voterSession } from "features/election/electionSlice";
import useLinkCodes from "features/election/hooks/useLinkCodes";
import { useAxios } from "hooks/useAxios";
import { useEffect, type ReactNode } from "react";
import { useDispatch, useSelector } from "react-redux";

import VoterKeySignIn from "./VoterKeySignIn";

interface VoterKeyGateProps {
  electionId: string;
  electionName: string;
  /** Whether the form is the whole page, or below a header. */
  isFullPage?: boolean;
  /** Shown once the voter has signed in. */
  children: ReactNode;
}

/**
 * Asks voters for their Voter ID and Key before they can see an election, unless this device
 * already has their session. A personal link always asks, as someone else may have used the device
 * before.
 */
export default function VoterKeyGate({
  electionId,
  electionName,
  isFullPage = true,
  children,
}: VoterKeyGateProps) {
  const dispatch = useDispatch();
  const session = useSelector(voterSession);
  const { codes, clearCodes } = useLinkCodes();
  const { triggerRequest } = useAxios<{ isSignedIn: boolean }>();

  useEffect(() => {
    if (session !== "unknown") return;
    const checkSession = async () => {
      const found = await triggerRequest({
        params: {
          method: "GET",
          url: "/api/v1/voter/session",
          params: { electionId },
        },
      });
      dispatch(setVoterSession(found?.isSignedIn ? "active" : "none"));
    };
    void checkSession();
  }, [dispatch, electionId, session, triggerRequest]);

  const handleSignedIn = () => {
    clearCodes();
    dispatch(setVoterSession("active"));
  };

  if (session === "unknown") return <p role="status">Loading election...</p>;
  if (session === "active" && !codes) return <>{children}</>;
  return (
    <VoterKeySignIn
      // Another link, for example a new key's, starts the form afresh.
      key={codes?.key}
      electionId={electionId}
      electionName={electionName}
      isFullPage={isFullPage}
      linkCodes={codes}
      hasFinished={session === "finished"}
      onSignedIn={handleSignedIn}
    />
  );
}
