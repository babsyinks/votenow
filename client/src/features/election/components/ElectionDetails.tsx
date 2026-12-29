import {
  userAuth,
  userAuthenticated,
  userNotAuthenticated,
} from "features/auth/userAuthSlice";
import ElectionDetailsAllData from "features/election/components/ElectionDetailsAllData";
import ElectionDetailsNoData from "features/election/components/ElectionDetailsNoData";
import {
  allElectionData,
  activeElectionId,
  setAllElectionData,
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
  userId: string;
  username: string;
  role: string;
}

const ElectionDetails = () => {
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
      const { electionData, votesShown, userId, username, role } = response;

      dispatch(setAllElectionData(electionData));
      dispatch(setVotesShown(votesShown));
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
    } else if (error) {
      dispatch(userNotAuthenticated());
      navigate("/signin", {
        replace: true,
        state: { from: location.pathname },
      });
    }
  }, [error, dispatch, isKeyVoter, location.pathname, navigate]);

  if (failedFetch) {
    return <ElectionDetailsNoData />;
  }

  return <ElectionDetailsAllData listOfElectionData={listOfElectionData} />;
};

export default memo(ElectionDetails);
