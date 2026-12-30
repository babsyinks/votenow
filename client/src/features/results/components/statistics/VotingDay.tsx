import { isSameDay } from "date-fns";

import ShareBar from "./ShareBar";
import styles from "./VotingDay.module.css";
import { describeCount, describePeople } from "../../helpers/describeCount";
import { describeDay, describeHours } from "../../helpers/describeTime";
import type { Peak, TimeSlot } from "../../helpers/timeSlots";

interface VotingDayProps {
  day: Date;
  /** The whole election's. */
  slots: TimeSlot[];
  peak: Peak | null;
}

const sumVoters = (slots: TimeSlot[]) =>
  slots.reduce((sum, { voters }) => sum + voters, 0);

/** Lists when votes came in on one day. Times without votes are only counted. */
export default function VotingDay({ day, slots, peak }: VotingDayProps) {
  const ofDay = slots.filter(({ start }) => isSameDay(start, day));
  const busy = ofDay.filter(({ votes }) => votes > 0);
  const quietCount = ofDay.length - busy.length;
  const most = peak?.slot.votes ?? 0;

  return (
    <div className={styles.day}>
      <div aria-live="polite">
        <h3 className={styles.title}>{describeDay(day)}</h3>
        <p className={styles.muted}>{describePeople(sumVoters(busy))} voted</p>
      </div>
      {busy.length > 0 && (
        <ul className={styles.slots}>
          {busy.map((slot) => (
            <li key={slot.start.getTime()} className={styles.slot}>
              <span className={styles.hours}>
                {describeHours(slot)}
                {slot.votes === most && (
                  <span className={styles.badge}>Peak</span>
                )}
              </span>
              <span className={styles.figures}>
                <strong>
                  {slot.voters > 0
                    ? `${describePeople(slot.voters)} voted`
                    : "No new voters"}
                </strong>{" "}
                <span className={styles.muted}>
                  {describeCount(slot.votes, "vote")}
                </span>
              </span>
              <ShareBar share={slot.votes / most} />
            </li>
          ))}
        </ul>
      )}
      {quietCount > 0 && (
        <p className={styles.muted}>
          {busy.length > 0
            ? "No votes came in at any other time that voting was open."
            : "No votes came in on this day."}
        </p>
      )}
    </div>
  );
}
