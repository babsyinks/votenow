import Block from "components/ui/Block";
import getPreElectionTimerSettings from "features/timer/data/getPreElectionTimerSettings";
import getTimeStatus from "features/timer/helpers/getTimeStatus";
import useOrientation from "hooks/useOrientation";
import React from "react";

import PreElectionCountDownTimerPart from "./PreElectionCountDownTimerPart";

function PreElectionCountDownTimer({ endTime }: { endTime: number }) {
  const { remainingTime, daysDuration } = getTimeStatus(endTime);
  const preElectionTimerSettings = getPreElectionTimerSettings(daysDuration);
  const isPortrait = useOrientation();

  return (
    <Block
      type={isPortrait ? "flex-vert-sa" : "flex-horz-sa"}
      className="ta-center"
    >
      {preElectionTimerSettings.map((parts, i) => (
        <PreElectionCountDownTimerPart
          remainingTime={remainingTime}
          {...parts}
          key={i}
        />
      ))}
    </Block>
  );
}

export default PreElectionCountDownTimer;
