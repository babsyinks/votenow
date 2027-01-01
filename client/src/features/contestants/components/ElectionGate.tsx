import RedirectToSignIn from "features/auth/components/RedirectToSignIn";
import { userAuth } from "features/auth/userAuthSlice";
import RedirectToNotAuthorized from "features/election/components/notAuthorized/RedirectToNotAuthorized";
import VoterKeyGate from "features/election/components/voterKey/VoterKeyGate";
import {
  setActiveElectionId,
  setUsesVoterKeys,
} from "features/election/electionSlice";
import useElectionShortLink from "features/election/hooks/useElectionShortLink";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import ContestantsLoader from "./ContestantsLoader";

/**
 * Lets people see an election's contestants in the way they would vote: with an account, or with a
 * Voter ID and Key. Voting doesn't have to be open.
 */
export default function ElectionGate() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(userAuth);
  const {
    shortLink = "",
    electionId,
    electionName,
    needsVoterKey,
    isLoading,
    error,
  } = useElectionShortLink();
  const [openedElectionId, setOpenedElectionId] = useState<string | null>(null);

  useEffect(() => {
    if (!electionId) return;
    dispatch(setActiveElectionId(electionId));
    // It also forgets the session of a voter in another election
    dispatch(setUsesVoterKeys(needsVoterKey));
    setOpenedElectionId(electionId);
  }, [dispatch, electionId, needsVoterKey]);

  if (isLoading) return <p role="status">Loading election...</p>;
  if (error || !electionId) {
    return <p role="alert">{error?.message || "Election link not found."}</p>;
  }
  if (openedElectionId !== electionId) {
    return <p role="status">Loading election...</p>;
  }

  const election = { electionId, electionName, shortLink };
  const forKeyVoters = (
    <VoterKeyGate
      electionId={electionId}
      electionName={electionName}
      // There is a header above the form
      isFullPage={false}
    >
      <ContestantsLoader {...election} isKeyVoter />
    </VoterKeyGate>
  );
  if (!isAuthenticated) {
    return needsVoterKey ? forKeyVoters : <RedirectToSignIn />;
  }
  return (
    <ContestantsLoader
      {...election}
      isKeyVoter={false}
      // The election's managers need no key, but everyone else with an account does.
      refusal={
        needsVoterKey ? (
          forKeyVoters
        ) : (
          <RedirectToNotAuthorized electionName={electionName} />
        )
      }
    />
  );
}
