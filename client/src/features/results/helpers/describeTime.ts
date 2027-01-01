import { format, isSameDay, isToday, startOfDay } from "date-fns";

import type { SlotUnit, TimeSlot } from "./timeSlots";

const DATE_AND_TIME = "MMM d, yyyy, h:mm a";

const formatHour = (date: Date) =>
  format(date, date.getMinutes() ? "h:mm a" : "h a");

/** Returns the hours of a slot, e.g. "2 PM to 3 PM". */
export const describeHours = ({ start, end }: TimeSlot) =>
  `${formatHour(start)} to ${formatHour(end)}`;

/** Returns a day, e.g. "Dec 30, 2026 (today)". */
export const describeDay = (day: Date) =>
  `${format(day, "MMM d, yyyy")}${isToday(day) ? " (today)" : ""}`;

/** Returns a slot with its day, e.g. "Dec 30, 2026, 2 PM to 3 PM". */
export const describeSlot = (slot: TimeSlot, unit: SlotUnit) => {
  const day = format(slot.start, "MMM d, yyyy");
  return unit === "day" ? day : `${day}, ${describeHours(slot)}`;
};

/** Returns when a slot starts, as briefly as fits below a chart: "Dec 30" or "2 PM". */
export const describeStart = (start: Date) =>
  start.getTime() === startOfDay(start).getTime()
    ? format(start, "MMM d")
    : formatHour(start);

/** Returns a moment, e.g. "Dec 30, 2:31 PM". */
export const describeMoment = (moment: string) =>
  format(new Date(moment), "MMM d, h:mm a");

/** Returns when voting was open, e.g. "Dec 30, 2026, 2:27 PM to 4:00 PM". */
export const describeOpenTime = (opensAt: string, closesAt: string) => {
  const [start, end] = [new Date(opensAt), new Date(closesAt)];
  const endFormat = isSameDay(start, end) ? "h:mm a" : DATE_AND_TIME;
  return `${format(start, DATE_AND_TIME)} to ${format(end, endFormat)}`;
};

/** Returns the time zone that times are shown in, e.g. "GMT+1". */
export const getTimeZone = () =>
  new Intl.DateTimeFormat("en", { timeZoneName: "short" })
    .formatToParts(new Date())
    .find(({ type }) => type === "timeZoneName")?.value;
