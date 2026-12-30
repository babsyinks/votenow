import { startOfDay } from "date-fns";
import { useState } from "react";

import StatisticsSection from "./StatisticsSection";
import VotingCalendar from "./VotingCalendar";
import VotingDay from "./VotingDay";
import VotingPace from "./VotingPace";
import styles from "./VotingTimes.module.css";
import { getTimeZone } from "../../helpers/describeTime";
import { getListUnit, getPeak, getSlots } from "../../helpers/timeSlots";
import type { VotingRecord } from "../../types/votingRecord.type";

/** When votes came in: a calendar with the days of the election, and the hours of one of them. */
export default function VotingTimes({ voting }: { voting: VotingRecord }) {
  const days = getSlots(voting, "day");
  const slots = getSlots(voting, getListUnit(voting));
  const peak = getPeak(slots);
  const [chosenDay, setChosenDay] = useState(() =>
    startOfDay(peak?.slot.start ?? days[0].start),
  );

  return (
    <StatisticsSection
      title="When People Voted"
      description={
        "Below each day is how many people voted. Choose one to see at what times. Everyone is " +
        "counted once, when their first vote came in. " +
        `Times are in your time zone (${getTimeZone()}).`
      }
    >
      <div className={styles.times}>
        <div className={styles.election}>
          <VotingCalendar
            days={days}
            chosenDay={chosenDay}
            onChoose={setChosenDay}
          />
          <VotingPace voting={voting} />
        </div>
        <VotingDay day={chosenDay} slots={slots} peak={peak} />
      </div>
    </StatisticsSection>
  );
}
