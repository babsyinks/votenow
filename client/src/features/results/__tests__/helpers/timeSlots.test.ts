import {
  describeDay,
  describeHours,
  describeOpenTime,
  describeSlot,
  describeStart,
} from "features/results/helpers/describeTime";
import {
  getChartUnit,
  getListUnit,
  getPeak,
  getSlots,
} from "features/results/helpers/timeSlots";

import { at, votingRecord } from "../testData/votingRecord";

const openFor = (hours: number) => ({
  ...votingRecord,
  opensAt: at(1, 0),
  closesAt: at(1, hours),
  firstVoteAt: null,
  lastVoteAt: null,
  periods: [],
});

describe("getSlots", () => {
  it("adds up the votes of every hour, also of those without any", () => {
    const slots = getSlots(votingRecord, "hour");
    expect(slots).toHaveLength(34);
    const busy = slots.filter(({ votes }) => votes > 0);
    expect(
      busy.map((slot) => [describeSlot(slot, "hour"), slot.voters, slot.votes]),
    ).toEqual([
      ["Dec 28, 2026, 9 AM to 10 AM", 1, 2],
      ["Dec 29, 2026, 2 PM to 3 PM", 3, 3],
      ["Dec 29, 2026, 4 PM to 5 PM", 0, 1],
    ]);
  });

  it("divides the same votes into days, 6 hours or 15 minutes", () => {
    const getVotes = (unit: "day" | "sixHours") =>
      getSlots(votingRecord, unit).map(({ votes }) => votes);
    expect(getVotes("day")).toEqual([2, 4]);
    expect(getVotes("sixHours")).toEqual([2, 0, 0, 0, 0, 4]);
    expect(getPeak(getSlots(votingRecord, "quarter"))).toMatchObject({
      slot: { votes: 2 },
      tiedCount: 1,
    });
  });

  it("includes votes from before voting opened, as the dates may have changed", () => {
    const slots = getSlots({ ...votingRecord, opensAt: at(29, 8) }, "day");
    expect(slots.map(({ voters }) => voters)).toEqual([1, 3]);
  });

  it.each([
    [1, "quarter", "quarter"],
    [3, "quarter", "quarter"],
    [10, "hour", "hour"],
    [48, "hour", "hour"],
    [72, "hour", "sixHours"],
    [24 * 20, "hour", "day"],
  ])("lists and charts %i hours per %s and %s", (hours, list, chart) => {
    expect(getListUnit(openFor(hours))).toBe(list);
    expect(getChartUnit(openFor(hours))).toBe(chart);
  });
});

describe("getPeak", () => {
  it("finds when most votes came in", () => {
    const peak = getPeak(getSlots(votingRecord, "hour"));
    expect(peak && describeHours(peak.slot)).toBe("2 PM to 3 PM");
    expect(peak?.tiedCount).toBe(0);
  });

  it("finds nothing without votes", () => {
    expect(getPeak(getSlots(openFor(5), "hour"))).toBeNull();
  });
});

describe("describing times", () => {
  it("only marks today", () => {
    expect(describeDay(new Date())).toMatch(/ \(today\)$/);
    expect(describeDay(new Date(at(28, 9)))).toBe("Dec 28, 2026");
  });

  it("only names the last day when it is another", () => {
    expect(describeOpenTime(at(28, 8), at(28, 9, 30))).toBe(
      "Dec 28, 2026, 8:00 AM to 9:30 AM",
    );
    expect(describeOpenTime(at(28, 8), at(29, 18))).toBe(
      "Dec 28, 2026, 8:00 AM to Dec 29, 2026, 6:00 PM",
    );
  });

  it("names the day below a chart where one starts, and else the time", () => {
    expect(describeStart(new Date(at(28, 0)))).toBe("Dec 28");
    expect(describeStart(new Date(at(28, 14, 15)))).toBe("2:15 PM");
  });
});
