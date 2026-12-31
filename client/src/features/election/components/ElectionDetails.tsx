import {
  userAuth,
  userAuthenticated,
  userNotAuthenticated,
} from "features/auth/userAuthSlice";
import ElectionDetailsAllData from "features/election/components/ElectionDetailsAllData";
import ElectionDetailsNoData from "features/election/components/ElectionDetailsNoData";
import RedirectToNotAuthorized from "features/election/components/notAuthorized/RedirectToNotAuthorized";
import {
  allElectionData,
  activeElectionId,
  setAllElectionData,
  setVoteCountdownSeconds,
  setVotesShown,
  usesVoterKeys,
} from "features/election/electionSlice";
import { setUserInfo } from "features/user/userSlice";
import { useAxios } from "hooks/useAxios";
import { useEffect, useState, memo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import { ElectionCategory } from "../types/electionCategoryType";

interface ElectionResponse {
  electionData: ElectionCategory[];
  /** Whether everyone's votes are included, or only the user's own. */
  votesShown: boolean;
  /** How long voters can cancel a vote for. Null when votes are sent right away. */
  voteCountdownSeconds: number | null;
  userId: string;
  username: string;
  role: string;
}

interface ElectionDetailsProps {
  electionName: string;
}

/** The voting page. People who may not vote in the election are sent to another page instead. */
const ElectionDetails = ({ electionName }: ElectionDetailsProps) => {
  const [failedFetch, setFailedFetch] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const userIsAuthenticated: boolean = useSelector(userAuth);
  const listOfElectionData = useSelector(allElectionData);
  const electionId = useSelector(activeElectionId);
  // VoterKeyGate has already let them in, and any account on this device is not theirs.
  const isKeyVoter: boolean = useSelector(usesVoterKeys);
  const hasAccess = isKeyVoter || userIsAuthenticated;

  const { response, error, triggerRequest } = useAxios<ElectionResponse>();
  const isRefused = !isKeyVoter && error?.code === "NOT_A_VOTER";

  useEffect(() => {
    if (!hasAccess) {
      navigate("/signin", {
        replace: true,
        state: { from: location.pathname },
      });
    }
  }, [hasAccess, location.pathname, navigate]);

  useEffect(() => {
    if (!hasAccess) return;

    dispatch(setAllElectionData([]));
    if (!electionId) {
      setFailedFetch(true);
      return;
    }

    setFailedFetch(false);
    const fetch = async () => {
      await triggerRequest({
        params: {
          method: "GET",
          url: `/api/v1/election/details?electionId=${encodeURIComponent(electionId)}`,
        },
      });
    };
    void fetch();
  }, [dispatch, electionId, hasAccess, triggerRequest]);

  useEffect(() => {
    if (response) {
      const {
        electionData,
        votesShown,
        voteCountdownSeconds,
        userId,
        username,
        role,
      } = response;

      dispatch(setAllElectionData(electionData));
      dispatch(setVotesShown(votesShown));
      dispatch(setVoteCountdownSeconds(voteCountdownSeconds));
      if (!isKeyVoter) dispatch(userAuthenticated({ role }));
      dispatch(setUserInfo({ username, userId, role }));

      if (electionData.length === 0) {
        setFailedFetch(true);
      }
    }
  }, [response, dispatch, isKeyVoter]);

  useEffect(() => {
    if (error && isKeyVoter) {
      setFailedFetch(true);
    } else if (error && !isRefused) {
      dispatch(userNotAuthenticated());
      navigate("/signin", {
        replace: true,
        state: { from: location.pathname },
      });
    }
  }, [error, dispatch, isKeyVoter, isRefused, location.pathname, navigate]);

  if (failedFetch) {
    return <ElectionDetailsNoData />;
  }
  if (isRefused) return <RedirectToNotAuthorized electionName={electionName} />;
  // Nothing of the election is shown until the server has said that they may see it.
  if (!response) return <p role="status">Loading election...</p>;

  return <ElectionDetailsAllData listOfElectionData={listOfElectionData} />;
};

export default memo(ElectionDetails);
