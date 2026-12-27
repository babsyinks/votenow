import Span from "components/ui/Span";

import ResultStatusIndicatorLoser from "./ResultStatusIndicatorLoser";
import ResultStatusIndicatorTie from "./ResultStatusIndicatorTie";
import ResultStatusIndicatorWinner from "./ResultStatusIndicatorWinner";

export interface ResultStatusIndicatorChooserProps {
  contestantTotalVotes: number;
  isTie: boolean;
  index: number;
}

export default function ResultStatusIndicatorChooser({
  contestantTotalVotes,
  isTie,
  index,
}: ResultStatusIndicatorChooserProps) {
  return (
    <Span>
      {index === 0 ? (
        isTie === false ? (
          contestantTotalVotes > 0 && <ResultStatusIndicatorWinner />
        ) : (
          <ResultStatusIndicatorTie />
        )
      ) : isTie ? (
        <ResultStatusIndicatorTie />
      ) : (
        <ResultStatusIndicatorLoser />
      )}
    </Span>
  );
}
