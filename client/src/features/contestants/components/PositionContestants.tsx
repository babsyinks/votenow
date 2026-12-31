import ContestantPhoto from "features/results/components/ContestantPhoto";
import { describeCount } from "features/results/helpers/describeCount";

import PillLink from "./PillLink";
import styles from "./PositionContestants.module.css";
import { getContestantName } from "../helpers/getContestantName";
import type { ListedContestant } from "../types/electionContestantsTypes";

interface PositionContestantsProps {
  position: string;
  contestants: ListedContestant[];
  shortLink: string;
}

/** The people contesting for a position, each with a link to their profile. */
export default function PositionContestants({
  position,
  contestants,
  shortLink,
}: PositionContestantsProps) {
  return (
    <section className={styles.panel} aria-label={position}>
      <div className={styles.heading}>
        <h2 className={styles.position}>{position}</h2>
        <span className={styles.count}>
          {describeCount(contestants.length, "contestant")}
        </span>
      </div>
      <ul className={styles.contestants}>
        {contestants.map((contestant) => {
          const name = getContestantName(contestant);
          return (
            <li key={contestant.contestant_id} className={styles.contestant}>
              <div className={styles.frame}>
                <div className={styles.photo}>
                  <ContestantPhoto
                    contestant={{ picture: contestant.picture }}
                  />
                </div>
              </div>
              <h3 className={styles.name}>{name}</h3>
              <PillLink
                to={`/${shortLink}/contestants/${contestant.contestant_id}`}
                aria-label={`View Profile of ${name}`}
                isStrong
              >
                View Profile
              </PillLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
