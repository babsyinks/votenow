import SoftDial from "components/ui/SoftDial";
import ContestantPhoto from "features/results/components/ContestantPhoto";
import { ArrowLeft } from "lucide-react";
import { useOutletContext, useParams } from "react-router-dom";

import styles from "./ContestantPage.module.css";
import ContestantText from "./ContestantText";
import OtherContestants from "./OtherContestants";
import PillLink from "./PillLink";
import {
  getContestantsPath,
  type ContestantTopic,
} from "../helpers/contestantTopics";
import { getContestantName } from "../helpers/getContestantName";
import type { ElectionContestantsContext } from "../types/electionContestantsTypes";

/**
 * A page about one contestant with their profile or manifesto, and the way to the others who want
 * the same position.
 */
export default function ContestantPage({ topic }: { topic: ContestantTopic }) {
  const { contestantId } = useParams<{ contestantId: string }>();
  const { electionId, electionName, shortLink, ballot } =
    useOutletContext<ElectionContestantsContext>();
  const contestants = ballot.find((entry) =>
    entry.contestants.some(
      ({ contestant_id }) => contestant_id === contestantId,
    ),
  )?.contestants;
  const contestant = contestants?.find(
    ({ contestant_id }) => contestant_id === contestantId,
  );

  return (
    <div className={styles.page}>
      <PillLink to={getContestantsPath(topic, shortLink)}>
        <ArrowLeft size={18} aria-hidden="true" />
        All contestants
      </PillLink>
      {contestants && contestant ? (
        <>
          <div className={styles.contestant}>
            <div className={styles.identity}>
              <SoftDial ring="#1d4ed8" variant="thin" aria-hidden="true">
                <div className={styles.photo}>
                  <ContestantPhoto
                    contestant={{ picture: contestant.picture }}
                  />
                </div>
              </SoftDial>
              <div className={styles.text}>
                <span className={styles.position}>{contestant.position}</span>
                <h1 className={styles.name}>{getContestantName(contestant)}</h1>
                <p className={styles.election}>{electionName}</p>
              </div>
            </div>
            <ContestantText
              // Another contestant's text must not be shown while this one's loads
              key={contestant.contestant_id}
              topic={topic}
              electionId={electionId}
              contestantId={contestant.contestant_id}
            />
          </div>
          <OtherContestants
            topic={topic}
            position={contestant.position}
            contestants={contestants.filter((other) => other !== contestant)}
            shortLink={shortLink}
          />
        </>
      ) : (
        <p role="alert">This contestant is not in {electionName}.</p>
      )}
    </div>
  );
}
