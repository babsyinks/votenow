import { ContestantType } from "features/election/types/contestantType";
import React from "react";

import ContestantBasicInfo from "./ContestantBasicInfo";
import ContestantPicture from "./ContestantPicture";
import ContestantVotesInfoStat from "./ContestantVotesInfoStat";
import ContestantVotesInfoSummary from "./ContestantVotesInfoSummary";

export interface ContestantMainInfoProps {
  contestant: ContestantType;
  totalVotes?: number;
  /** Indicates if the lines for votes and vote percent appear at all. */
  votesShown?: boolean;
  /** Indicates if those lines have their values yet, e.g. because the user has voted. */
  showInfo: boolean;
  votePercentColor?: Record<string, string>;
  showExpandedStats?: boolean;
}

const ContestantMainInfo: React.FC<ContestantMainInfoProps> = ({
  contestant,
  totalVotes,
  votesShown = true,
  showInfo,
  votePercentColor,
  showExpandedStats = true,
}) => {
  const { contestant_id, surname, firstname, picture, votes } = contestant;

  return (
    <>
      <ContestantPicture
        picture={picture}
        showFullPicture={!showExpandedStats}
      />
      <ContestantBasicInfo type="Name" value={`${surname} ${firstname}`} />
      {votesShown && (
        <ContestantVotesInfoSummary
          showInfo={showInfo}
          contestantVotes={votes.length}
          totalVotes={totalVotes}
          showExpandedStats={showExpandedStats}
        />
      )}
      {votesShown && showExpandedStats && (
        <ContestantVotesInfoStat
          showInfo={showInfo}
          contestantVotes={votes.length}
          totalVotes={totalVotes}
          contestantElectionStatusColor={votePercentColor?.[contestant_id]}
        />
      )}
    </>
  );
};

export default ContestantMainInfo;
