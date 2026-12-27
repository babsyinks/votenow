import Block from "components/ui/Block";
import Heading from "components/ui/Heading";
import type { ElectionCategory } from "features/election/types/electionCategoryType";
import { useState } from "react";

import ResultForAllContestants from "./ResultForAllContestants";
import ResultsPositionsTabs from "./ResultsPositionsTabs";
import getSortedResults from "../helpers/getSortedResults";

function ResultsAll({ result }: { result: ElectionCategory[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sortedResults = getSortedResults(result, currentIndex);
  return (
    <Block>
      <Heading type="h2" className="ff-nanum ta-center text-responsive-1p8">
        Election Results
      </Heading>
      <ResultsPositionsTabs
        result={result}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
      />
      <ResultForAllContestants sortedResults={sortedResults} />
    </Block>
  );
}

export default ResultsAll;
