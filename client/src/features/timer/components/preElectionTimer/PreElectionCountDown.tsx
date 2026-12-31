import buttonStyles from "components/ui/Button.module.css";
import Heading from "components/ui/Heading";
import PreElectionCountDownTimer from "features/timer/components/preElectionTimer/PreElectionCountDownTimer";
import MultiLayerWrapper from "layout/MultiLayerWrapper";
import { ContactRound } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

interface PreElectionCountDownProps {
  endTime: number;
  /** The code that identifies the election in addresses. */
  shortLink: string;
}

/** Tells voters how long to wait. Until then, they can read about the contestants. */
function PreElectionCountDown({
  endTime,
  shortLink,
}: PreElectionCountDownProps) {
  // A personal link has the voter's codes in it, which fill in the form on the next page
  const { hash } = useLocation();

  return (
    <MultiLayerWrapper>
      <Heading type="h2">The Election Will Start In:</Heading>
      <PreElectionCountDownTimer endTime={endTime} />
      <Heading type="h2">Please Come Back To Vote Then.</Heading>
      <NavLink
        to={{ pathname: `/${shortLink}/contestants`, hash }}
        className={`${buttonStyles.btn} ${buttonStyles["primary-btn"]}`}
      >
        <ContactRound aria-hidden="true" />
        View Contestants Profiles
      </NavLink>
    </MultiLayerWrapper>
  );
}

export default PreElectionCountDown;
