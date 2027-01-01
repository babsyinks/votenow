import {
  addDays,
  addHours,
  addMinutes,
  differenceInMinutes,
  max,
  min,
  roundToNearestMinutes,
  setHours,
  startOfDay,
  startOfHour,
} from "date-fns";

import type { VotingRecord } from "../types/votingRecord.type";

export type SlotUnit = "quarter" | "hour" | "sixHours" | "day";

/** A part of the time that voting was open, in the time zone of the person who looks at it. */
export interface TimeSlot {
  start: Date;
  end: Date;
  voters: number;
  votes: number;
}

const UNITS: Record<
  SlotUnit,
  { getStart: (date: Date) => Date; getEnd: (start: Date) => Date }
> = {
  quarter: {
    getStart: (date) =>
      roundToNearestMinutes(date, { nearestTo: 15, roundingMethod: "floor" }),
    getEnd: (start) => addMinutes(start, 15),
  },
  hour: { getStart: startOfHour, getEnd: (start) => addHours(start, 1) },
  sixHours: {
    getStart: (date) =>
      setHours(startOfDay(date), Math.floor(date.getHours() / 6) * 6),
    getEnd: (start) => setHours(start, start.getHours() + 6),
  },
  day: { getStart: startOfDay, getEnd: (start) => addDays(start, 1) },
};

/** Returns when voting was open. Votes from before or after are included, if the times changed. */
const getRange = (voting: VotingRecord) => {
  const { opensAt, closesAt, firstVoteAt, lastVoteAt } = voting;
  const times = [opensAt, closesAt, firstVoteAt, lastVoteAt].flatMap((time) =>
    time ? [new Date(time)] : [],
  );
  return { start: min(times), end: max(times) };
};

/** Returns how many hours voting was open. */
export const getOpenHours = (voting: VotingRecord) => {
  const { start, end } = getRange(voting);
  return differenceInMinutes(end, start) / 60;
};

/** Returns the unit for a list of times: 15 minutes for a short election, or else an hour. */
export const getListUnit = (voting: VotingRecord): SlotUnit =>
  getOpenHours(voting) <= 3 ? "quarter" : "hour";

/** Returns the unit that lets the whole election fit in one chart. */
export const getChartUnit = (voting: VotingRecord): SlotUnit => {
  const hours = getOpenHours(voting);
  if (hours <= 48) return getListUnit(voting);
  return hours <= 14 * 24 ? "sixHours" : "day";
};

/** Divides the time that voting was open, also the parts of it without votes. */
export const getSlots = (voting: VotingRecord, unit: SlotUnit): TimeSlot[] => {
  const { getStart, getEnd } = UNITS[unit];
  const range = getRange(voting);
  const slots = new Map<number, TimeSlot>();
  for (
    let start = getStart(range.start);
    start <= range.end;
    start = getEnd(start)
  ) {
    slots.set(start.getTime(), {
      start,
      end: getEnd(start),
      voters: 0,
      votes: 0,
    });
  }

  voting.periods.forEach(({ startsAt, voters, votes }) => {
    const slot = slots.get(getStart(new Date(startsAt)).getTime());
    if (!slot) return;
    slot.voters += voters;
    slot.votes += votes;
  });
  // Voting closes at the end of a slot, not at the start of another
  return [...slots.values()].filter(
    ({ start, votes }) => start < range.end || votes > 0,
  );
};

export interface Peak {
  slot: TimeSlot;
  /** How many other slots had just as many votes. */
  tiedCount: number;
}

/** Finds when most votes came in: the first time, if there were more. */
export const getPeak = (slots: TimeSlot[]): Peak | null => {
  const most = Math.max(0, ...slots.map(({ votes }) => votes));
  if (most === 0) return null;
  const [slot, ...tied] = slots.filter(({ votes }) => votes === most);
  return { slot, tiedCount: tied.length };
};
