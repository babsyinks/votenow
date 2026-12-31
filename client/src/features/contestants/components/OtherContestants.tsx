import ContestantPhoto from "features/results/components/ContestantPhoto";

import styles from "./OtherContestants.module.css";
import PillLink from "./PillLink";
import {
  getContestantsPath,
  type ContestantTopic,
} from "../helpers/contestantTopics";
import { getContestantName } from "../helpers/getContestantName";
import type { ListedContestant } from "../types/electionContestantsTypes";

interface OtherContestantsProps {
  topic: ContestantTopic;
  position: string;
  contestants: ListedContestant[];
  shortLink: string;
}

/** Links to the pages of everyone else who is contesting for a position, if there is anyone. */
export default function OtherContestants({
  topic,
  position,
  contestants,
  shortLink,
}: OtherContestantsProps) {
  if (contestants.length === 0) return null;

  return (
    <section className={styles.others} aria-labelledby="other-contestants">
      <h2 id="other-contestants" className={styles.title}>
        Also contesting for <span className={styles.position}>{position}</span>
      </h2>
      <ul className={styles.list}>
        {contestants.map((contestant) => (
          <li key={contestant.contestant_id}>
            <PillLink
              to={getContestantsPath(
                topic,
                shortLink,
                contestant.contestant_id,
              )}
            >
              <span className={styles.link}>
                <span className={styles.photo}>
                  <ContestantPhoto
                    contestant={{ picture: contestant.picture }}
                  />
                </span>
                <span className={styles.name}>
                  {getContestantName(contestant)}
                </span>
              </span>
            </PillLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
