import buttonStyles from "components/ui/Button.module.css";
import Heading from "components/ui/Heading";
import { getContestantsPath } from "features/contestants/helpers/contestantTopics";
import PreElectionCountDownTimer from "features/timer/components/preElectionTimer/PreElectionCountDownTimer";
import MultiLayerWrapper from "layout/MultiLayerWrapper";
import { BookOpen, ContactRound } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import styles from "./PreElectionCountDown.module.css";

interface PreElectionCountDownProps {
  endTime: number;
  /** The code that identifies the election in addresses. */
  shortLink: string;
}

/**
 * Tells voters how long to wait. Until then, they can read about the contestants. That opens in a
 * new tab, so that the countdown stays open.
 */
function PreElectionCountDown({
  endTime,
  shortLink,
}: PreElectionCountDownProps) {
  // A personal link has the voter's codes in it, which fill in the form on the next page
  const { hash } = useLocation();
  const linkClass = `${buttonStyles.btn} ${buttonStyles["primary-btn"]}`;

  return (
    <MultiLayerWrapper>
      <Heading type="h2">The Election Will Start In:</Heading>
      <PreElectionCountDownTimer endTime={endTime} />
      <Heading type="h2">Please Come Back To Vote Then.</Heading>
      <div className={styles.links}>
        <Link
          to={{ pathname: getContestantsPath("profile", shortLink), hash }}
          target="_blank"
          rel="noopener"
          className={linkClass}
          aria-label="View Contestants Profiles (opens in a new tab)"
        >
          <ContactRound aria-hidden="true" />
          View Contestants Profiles
        </Link>
        <Link
          to={{ pathname: getContestantsPath("manifesto", shortLink), hash }}
          target="_blank"
          rel="noopener"
          className={linkClass}
          aria-label="View Contestants Manifestos (opens in a new tab)"
        >
          <BookOpen aria-hidden="true" />
          View Contestants Manifestos
        </Link>
      </div>
    </MultiLayerWrapper>
  );
}

export default PreElectionCountDown;
