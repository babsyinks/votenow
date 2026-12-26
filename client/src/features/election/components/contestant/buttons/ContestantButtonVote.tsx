import { useAxios } from "hooks/useAxios";
import { useToastMessage } from "hooks/useToastMessage";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import Button from "components/ui/Button";
import { activeElectionId, updateVotes } from "features/election/electionSlice";
import { userInfo } from "features/user/userSlice";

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
  const { userId } = useSelector(userInfo);
  const electionId = useSelector(activeElectionId);
  const { response, error, triggerRequest } = useAxios();
  const { triggerFailureToast } = useToastMessage();

  useEffect(() => {
    if (response) {
      const { positionVotes, contestantVotes } = response;
      dispatch(
        updateVotes({ positionVotes, contestantVotes, contestantId, position }),
      );
      setDisableVote(false);
    }
  }, [response, dispatch, contestantId, position]);

  useEffect(() => {
    if (error) {
      triggerFailureToast("An error occured! Try again later.");
    }
  }, [error, triggerFailureToast]);

  const voteForContestant = async () => {
    if (!electionId) {
      triggerFailureToast("Open this election using its election-specific link.");
      return;
    }

    setDisableVote(true);

    await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/election/vote",
        // "https://votingapp-pmev.onrender.com/api/v1/election/vote",
        data: { userId, contestantId, position, electionId },
      },
    });
  };
  return (
    <Button
      onClick={voteForContestant}
      className="rnd-corner-btn rnd-corner-btn-sized swp-col-lime"
      disabled={disableVote || !electionId}
    >
      Vote
    </Button>
  );
};
export default ContestantButtonVote;
