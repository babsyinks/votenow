import SoftDial from "components/ui/SoftDial";
import ContestantPhoto from "features/results/components/ContestantPhoto";
import { ArrowLeft } from "lucide-react";
import { useOutletContext, useParams } from "react-router-dom";

import styles from "./ContestantProfile.module.css";
import OtherContestants from "./OtherContestants";
import PillLink from "./PillLink";
import ProfileText from "./ProfileText";
import { getContestantName } from "../helpers/getContestantName";
import type { ElectionContestantsContext } from "../types/electionContestantsTypes";

/** A page about one contestant, and the way to the others who want the same position. */
export default function ContestantProfile() {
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
      <PillLink to={`/${shortLink}/contestants`}>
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
            <ProfileText
              // Another contestant's profile must not be shown while this one's loads
              key={contestant.contestant_id}
              electionId={electionId}
              contestantId={contestant.contestant_id}
            />
          </div>
          <OtherContestants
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
