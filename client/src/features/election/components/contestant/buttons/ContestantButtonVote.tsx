import Button from "components/ui/Button";
import { voteCountdownSeconds } from "features/election/electionSlice";
import {
  useCastVote,
  type VoteChoice,
} from "features/election/hooks/useCastVote";
import { useVoteCountdown } from "features/election/hooks/useVoteCountdown";
import { getPendingContestantId } from "features/election/pendingVotesSlice";
import { Vote, X } from "lucide-react";
import type { MouseEvent, JSX } from "react";
import { useSelector } from "react-redux";

export type ContestantButtonVoteProps = VoteChoice;

/**
 * This component represents a single vote button. Each contestant has their own vote button that
 * voters can click on to vote. In elections with vote cancelling, it then counts down before the
 * vote is sent, and clicking it again cancels the vote.
 */
const ContestantButtonVote = ({
  contestantId,
  position,
}: ContestantButtonVoteProps): JSX.Element => {
  const countdownLength = useSelector(voteCountdownSeconds);
  const pendingContestantId = useSelector(getPendingContestantId(position));
  const { castVote, isCasting, canVote } = useCastVote({
    contestantId,
    position,
  });
  const { secondsLeft, start, cancel } = useVoteCountdown({
    contestantId,
    position,
    castVote,
  });
  const isOtherPending =
    pendingContestantId !== undefined && pendingContestantId !== contestantId;

  const handleClick = ({ detail: clickCount }: MouseEvent) => {
    if (!countdownLength) {
      void castVote();
      return;
    }
    // The second click of a double-click would undo what the first one did.
    if (clickCount > 1) return;
    if (secondsLeft === null) start(countdownLength);
    else cancel();
  };

  if (secondsLeft !== null) {
    return (
      <Button onClick={handleClick} className="contestant-btn cancel-btn">
        <X aria-hidden="true" />
        Click to Cancel ({secondsLeft})
      </Button>
    );
  }

  return (
    <Button
      onClick={handleClick}
      className="contestant-btn swp-col-lime"
      disabled={isCasting || isOtherPending || !canVote}
      aria-busy={isCasting}
    >
      <Vote aria-hidden="true" />
      Vote
    </Button>
  );
};
export default ContestantButtonVote;
