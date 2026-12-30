import type { ElectionCategory } from "features/election/types/electionCategoryType";
import { useState } from "react";

import ChoiceTabs from "./ChoiceTabs";
import styles from "./ResultsAll.module.css";
import ResultsDial from "./ResultsDial";
import ResultsIntro from "./ResultsIntro";
import ResultSlider from "./ResultSlider";
import { getPositionResult } from "../helpers/getPositionResult";

interface ResultsAllProps {
  electionName: string;
  result: ElectionCategory[];
}

/** Shows one position's results at a time, with a button for each position. */
export default function ResultsAll({ electionName, result }: ResultsAllProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const positionResult = getPositionResult(result[currentIndex]);

  return (
    <div className={styles.results}>
      <ResultsIntro title="Election Results" details={electionName}>
        <ChoiceTabs
          label="Positions"
          choices={result.map(({ position }) => position)}
          currentIndex={currentIndex}
          setCurrentIndex={setCurrentIndex}
        />
      </ResultsIntro>

      <div className={styles.position}>
        <ResultsDial result={positionResult} />
        <section className={styles.panel} aria-label="All contestants">
          <ol className={styles.contestants}>
            {positionResult.contestants.map((contestant, index) => (
              // Kept when the position changes, so that the handles slide to their new places
              <ResultSlider key={index} contestant={contestant} />
            ))}
          </ol>
          <div className={styles.scale} aria-hidden="true">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </section>
      </div>
    </div>
  );
}
