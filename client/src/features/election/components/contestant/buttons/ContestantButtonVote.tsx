import Button from "components/ui/Button";
import {
  activeElectionId,
  setVoterSession,
  updateVotes,
  usesVoterKeys,
} from "features/election/electionSlice";
import { useAxios } from "hooks/useAxios";
import { Vote } from "lucide-react";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";

export interface ContestantButtonVoteProps {
  /* The id of the contestant who this vote button appears under. */
  contestantId: string;
  /* The position this contestant is vying for, e.g president. */
  position: string;
}

/**
 * This component represents a single vote button. Each contestant has their own vote button that
 * voters can click on to vote.
 */
const ContestantButtonVote = ({
  contestantId,
  position,
}: ContestantButtonVoteProps): JSX.Element => {
  const [disableVote, setDisableVote] = useState(false);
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
      setDisableVote(false);
    }
  }, [response, dispatch, contestantId, position]);

  useEffect(() => {
    if (error) {
      toast.error("Your vote was not counted", { description: error.message });
      setDisableVote(false);
      // Their session may have ended. If not, this loads what they already voted for elsewhere.
      if (isKeyVoter) dispatch(setVoterSession("unknown"));
    }
  }, [dispatch, error, isKeyVoter]);

  const voteForContestant = async () => {
    if (!electionId) {
      toast.error("Open this election using its election-specific link.");
      return;
    }

    setDisableVote(true);

    await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/election/vote",
        // "https://votingapp-pmev.onrender.com/api/v1/election/vote",
        data: { contestantId, electionId },
      },
    });
  };
  return (
    <Button
      onClick={voteForContestant}
      className="contestant-btn swp-col-lime"
      disabled={disableVote || !electionId}
      aria-busy={disableVote}
    >
      <Vote aria-hidden="true" />
      Vote
    </Button>
  );
};
export default ContestantButtonVote;
