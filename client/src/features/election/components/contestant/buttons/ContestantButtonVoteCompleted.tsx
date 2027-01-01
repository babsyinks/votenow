import Button from "components/ui/Button";
import I from "components/ui/I";
import React from "react";

export interface ContestantButtonVoteCompletedProps {
  /**
   * Indicates if the current user has already voted for this contestant. Left out when they voted
   * for the position but whom they chose is not shown.
   */
  votedFor?: boolean;
}

/**
 * This component shows if the contestant owning this button has already been voted for by the
 * current logged in user. When this component renders, it sets the button appearance based on if
 * the user has voted for the contestant or not.
 */
const ContestantButtonVoteCompleted: React.FC<
  ContestantButtonVoteCompletedProps
> = ({ votedFor }) => {
  if (votedFor === undefined) {
    return (
      <Button className="contestant-btn bg-black cs-not-allowed text-white">
        You have voted
      </Button>
    );
  }

  const iTagDetails = votedFor
    ? { color: "text-lime", class: "fa-check-circle" }
    : { color: "text-red", class: "fa-times-circle" };

  return (
    <Button
      className={`contestant-btn bg-black cs-not-allowed ${iTagDetails.color}`}
    >
      <I className={`far ${iTagDetails.class} fa-lg cs-not-allowed`} />
    </Button>
  );
};

export default ContestantButtonVoteCompleted;
