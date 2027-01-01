import { areVotesShown, usesVoterKeys } from "features/election/electionSlice";
import { ContestantType } from "features/election/types/contestantType";
import { useSelector } from "react-redux";

import ContestantButtonVote from "./buttons/ContestantButtonVote";
import ContestantButtonVoteCompleted from "./buttons/ContestantButtonVoteCompleted";
import ContestantPageLink from "./buttons/ContestantPageLink";
import ContestantFrame from "./ContestantFrame";
import ContestantMainInfo from "./info/ContestantMainInfo";
import { userInfo } from "../../../user/userSlice";

export interface ContestantViewProps {
  contestant: ContestantType;
  position: string;
  totalVotes: number;
  isButtonDisabled: boolean;
  votePercentColor: Record<string, string>;
}

/**
 * This component renders all main details about a contestant, e.g the basic information, vote
 * statistics, voting button and current voting state, e.t.c.
 */
const ContestantView: React.FC<ContestantViewProps> = ({
  contestant,
  position,
  totalVotes,
  isButtonDisabled,
  votePercentColor,
}) => {
  const { contestant_id: contestantId, votes } = contestant;
  const { userId } = useSelector(userInfo);
  const votesShown = useSelector(areVotesShown);
  // The server doesn't say whom they chose, as someone else may have their key.
  const isChoiceHidden = useSelector(usesVoterKeys);

  return (
    <ContestantFrame>
      <ContestantMainInfo
        contestant={contestant}
        totalVotes={totalVotes}
        votesShown={votesShown}
        showInfo={isButtonDisabled}
        votePercentColor={votePercentColor}
      />
      <ContestantPageLink topic="manifesto" contestant={contestant} />
      <ContestantPageLink topic="profile" contestant={contestant} />
      {!isButtonDisabled ? (
        <ContestantButtonVote contestantId={contestantId} position={position} />
      ) : isChoiceHidden ? (
        <ContestantButtonVoteCompleted />
      ) : (
        <ContestantButtonVoteCompleted votedFor={votes.includes(userId)} />
      )}
    </ContestantFrame>
  );
};

export default ContestantView;
