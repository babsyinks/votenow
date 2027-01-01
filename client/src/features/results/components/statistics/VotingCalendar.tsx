import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CSSProperties } from "react";
import { DayPicker } from "react-day-picker";

import styles from "./VotingCalendar.module.css";
import type { TimeSlot } from "../../helpers/timeSlots";

interface VotingCalendarProps {
  /** The days that voting was open. The others can't be chosen. */
  days: TimeSlot[];
  chosenDay: Date;
  onChoose: (day: Date) => void;
}

/** Shows how many people voted on each day. The more did, the darker the day is. */
export default function VotingCalendar({
  days,
  chosenDay,
  onChoose,
}: VotingCalendarProps) {
  const busiest = Math.max(1, ...days.map(({ voters }) => voters));

  const renderDay = (date: Date) => {
    const day = days.find(({ start }) => start.getTime() === date.getTime());
    const level = (day?.voters ?? 0) / busiest;
    return (
      <span
        className={styles.content}
        style={{ "--level": level } as CSSProperties}
      >
        <span>{date.getDate()}</span>{" "}
        {day && (
          <span className={styles.count}>
            {day.voters.toLocaleString()} <span className="sr-only">voted</span>
          </span>
        )}
      </span>
    );
  };

  return (
    <DayPicker
      mode="single"
      required
      selected={chosenDay}
      onSelect={(day) => day && onChoose(day)}
      defaultMonth={chosenDay}
      fromDate={days[0].start}
      toDate={days[days.length - 1].start}
      formatters={{ formatDay: renderDay }}
      components={{
        IconLeft: () => <ChevronLeft aria-hidden="true" />,
        IconRight: () => <ChevronRight aria-hidden="true" />,
      }}
      classNames={{
        caption: styles.caption,
        caption_label: styles.month,
        vhidden: "sr-only",
        nav: styles.nav,
        nav_button: styles.navButton,
        table: styles.table,
        head_cell: styles.weekday,
        cell: styles.cell,
        day: styles.day,
        day_selected: styles.chosen,
        day_disabled: styles.closed,
      }}
    />
  );
}
