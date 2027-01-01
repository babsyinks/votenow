import { describeCount } from "./describeCount";
import { describeDay, describeHours } from "./describeTime";
import type { Peak } from "./timeSlots";

/** Says when most votes came in, for a StatTile. */
export const describePeak = ({ slot, tiedCount }: Peak) => {
  const details = [
    describeDay(slot.start),
    `${describeCount(slot.votes, "vote")} came in`,
  ];
  if (tiedCount > 0) {
    details.push(`as many as in ${describeCount(tiedCount, "other period")}`);
  }
  return { value: describeHours(slot), children: details.join(" · ") };
};
