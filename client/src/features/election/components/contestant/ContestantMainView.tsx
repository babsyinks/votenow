import { areVotesShown, usesVoterKeys } from "features/election/electionSlice";
import { getPendingContestantId } from "features/election/pendingVotesSlice";
import { ContestantType } from "features/election/types/contestantType";
import { ManifestoControl } from "features/election/types/manifestoControlType";
import { useSelector } from "react-redux";

import ContestantButtonManifesto from "./buttons/ContestantButtonManifesto";
import ContestantButtonVote from "./buttons/ContestantButtonVote";
import ContestantButtonVoteCompleted from "./buttons/ContestantButtonVoteCompleted";
import ContestantProfileLink from "./buttons/ContestantProfileLink";
import ContestantFrame from "./ContestantFrame";
import ContestantMainInfo from "./info/ContestantMainInfo";
import { userInfo } from "../../../user/userSlice";

export interface ContestantMainViewProps {
  contestant: ContestantType;
  position: string;
  totalVotes: number;
  isButtonDisabled: boolean;
  votePercentColor: Record<string, string>;
  manifestoControl: ManifestoControl;
}

/**
 * This component renders all main details about a contestant, e.g the basic information, vote
 * statistics, voting button and current voting state, e.t.c.
 */
const ContestantMainView: React.FC<ContestantMainViewProps> = ({
  contestant,
  position,
  totalVotes,
  isButtonDisabled,
  votePercentColor,
  manifestoControl,
}) => {
  const { contestant_id: contestantId, votes } = contestant;
  const { userId } = useSelector(userInfo);
  const votesShown = useSelector(areVotesShown);
  const isVotePending =
    useSelector(getPendingContestantId(position)) === contestantId;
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
      <ContestantButtonManifesto
        manifestoControl={manifestoControl}
        isDisabled={isVotePending}
      />
      <ContestantProfileLink contestant={contestant} />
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

export default ContestantMainView;
