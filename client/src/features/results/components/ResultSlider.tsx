import type { CSSProperties } from "react";

import ContestantPhoto from "./ContestantPhoto";
import styles from "./ResultSlider.module.css";
import { describeCount } from "../helpers/describeCount";
import { formatShare } from "../helpers/formatShare";
import { getOrdinal } from "../helpers/getOrdinal";
import type { ContestantResult } from "../types/positionResult.type";

interface ResultSliderProps {
  contestant: ContestantResult;
}

/** A contestant's share of the votes, as a slider with their photo for a handle. */
export default function ResultSlider({ contestant }: ResultSliderProps) {
  const { name, votes, share, place, color } = contestant;

  return (
    <li className={styles.row}>
      <div className={styles.figures}>
        <span className={styles.contestant}>
          <strong className={styles.name}>{name}</strong>{" "}
          {place && <span className={styles.muted}>{getOrdinal(place)}</span>}
        </span>
        <span className={styles.votes}>
          <strong>{describeCount(votes, "vote")}</strong>{" "}
          <span className={styles.muted}>({formatShare(share)})</span>
        </span>
      </div>
      <div
        className={styles.slider}
        style={{ "--share": share, "--color": color } as CSSProperties}
        aria-hidden="true"
      >
        <div className={styles.track} />
        <div className={styles.fill} />
        <div className={styles.handle}>
          <div className={styles.photo}>
            <ContestantPhoto contestant={contestant} />
          </div>
        </div>
      </div>
    </li>
  );
}
