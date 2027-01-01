import ContestantPhoto from "features/results/components/ContestantPhoto";
import { describeCount } from "features/results/helpers/describeCount";

import PillLink from "./PillLink";
import styles from "./PositionContestants.module.css";
import {
  contestantTopics,
  getContestantsPath,
  type ContestantTopic,
} from "../helpers/contestantTopics";
import { getContestantName } from "../helpers/getContestantName";
import type { ListedContestant } from "../types/electionContestantsTypes";

interface PositionContestantsProps {
  topic: ContestantTopic;
  position: string;
  contestants: ListedContestant[];
  shortLink: string;
}

/** The people contesting for a position, each with a link to their profile or manifesto. */
export default function PositionContestants({
  topic,
  position,
  contestants,
  shortLink,
}: PositionContestantsProps) {
  const { action } = contestantTopics[topic];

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
                to={getContestantsPath(
                  topic,
                  shortLink,
                  contestant.contestant_id,
                )}
                aria-label={`${action} of ${name}`}
                isStrong
              >
                {action}
              </PillLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
