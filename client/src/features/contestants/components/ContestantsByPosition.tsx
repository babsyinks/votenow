import { userAuth } from "features/auth/userAuthSlice";
import ResultsIntro from "features/results/components/ResultsIntro";
import { ArrowLeft } from "lucide-react";
import { useSelector } from "react-redux";
import { useOutletContext } from "react-router-dom";

import styles from "./ContestantsByPosition.module.css";
import PillLink from "./PillLink";
import PositionContestants from "./PositionContestants";
import {
  contestantTopics,
  type ContestantTopic,
} from "../helpers/contestantTopics";
import { describeVotingDates } from "../helpers/describeVotingDates";
import type { ElectionContestantsContext } from "../types/electionContestantsTypes";

/** Lists who is contesting in an election, one panel for each position. */
export default function ContestantsByPosition({
  topic,
}: {
  topic: ContestantTopic;
}) {
  const { electionName, shortLink, ballot, organizationName, ...dates } =
    useOutletContext<ElectionContestantsContext>();
  // Voters without an account have no list of elections to go back to
  const isAuthenticated = useSelector(userAuth);
  const votingDates = describeVotingDates(dates);

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <PillLink
          to={
            isAuthenticated
              ? `/${contestantTopics[topic].path}`
              : `/${shortLink}/vote`
          }
        >
          <ArrowLeft size={18} aria-hidden="true" />
          {isAuthenticated ? "All elections" : "Back to the election"}
        </PillLink>
        <ResultsIntro
          title={electionName}
          details={
            organizationName
              ? `${organizationName}. ${votingDates}`
              : votingDates
          }
        />
      </div>
      {ballot.length > 0 ? (
        <div className={styles.positions}>
          {ballot.map(({ position, contestants }) => (
            <PositionContestants
              key={position}
              topic={topic}
              position={position}
              contestants={contestants}
              shortLink={shortLink}
            />
          ))}
        </div>
      ) : (
        <p className={styles.none}>
          This election has no contestants yet. Please come back later.
        </p>
      )}
    </div>
  );
}
