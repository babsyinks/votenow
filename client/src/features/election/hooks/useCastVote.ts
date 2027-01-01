import {
  activeElectionId,
  setVoterSession,
  updateVotes,
  usesVoterKeys,
} from "features/election/electionSlice";
import { useAxios } from "hooks/useAxios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

export interface VoteChoice {
  /** The id of the contestant to vote for. */
  contestantId: string;
  /** The position this contestant is vying for, e.g president. */
  position: string;
}

/** Sends a vote to the server, then shows the new votes or why it was not counted. */
export const useCastVote = ({ contestantId, position }: VoteChoice) => {
  const [isCasting, setIsCasting] = useState(false);
  const dispatch = useDispatch();
  const electionId = useSelector(activeElectionId);
  const isKeyVoter = useSelector(usesVoterKeys);
  const { response, error, triggerRequest } = useAxios<{
    positionVotes: string[];
    contestantVotes: string[];
    votesShown: boolean;
  }>();

  useEffect(() => {
    if (response) {
      const { positionVotes, contestantVotes, votesShown } = response;
      dispatch(
        updateVotes({
          positionVotes,
          contestantVotes,
          contestantId,
          position,
          votesShown,
        }),
      );
      setIsCasting(false);
    }
  }, [response, dispatch, contestantId, position]);

  useEffect(() => {
    if (error) {
      toast.error("Your vote was not counted", { description: error.message });
      setIsCasting(false);
      // Their session may have ended. If not, this loads what they already voted for elsewhere.
      if (isKeyVoter) dispatch(setVoterSession("unknown"));
    }
  }, [dispatch, error, isKeyVoter]);

  /** Resolves once the server has answered. */
  const castVote = async () => {
    if (!electionId) {
      toast.error("Open this election using its election-specific link.");
      return;
    }

    setIsCasting(true);

    await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/election/vote",
        data: { contestantId, electionId },
      },
    });
  };

  return { castVote, isCasting, canVote: Boolean(electionId) };
};
