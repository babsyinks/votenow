import countElectionStatuses from "features/home/helpers/countElectionStatuses";
import { vi } from "vitest";

const HOUR = 3600000;
const WEEK = 7 * 24 * HOUR;

const election = (start: number, end: number) => ({
  startDate: new Date(Date.now() + start).toISOString(),
  endDate: new Date(Date.now() + end).toISOString(),
});

describe("countElectionStatuses", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-30T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts the elections of each status, in the order elections go through them", () => {
    expect(
      countElectionStatuses([
        election(-3 * HOUR, -HOUR),
        election(-HOUR, HOUR),
        election(-4 * HOUR, -2 * HOUR),
        election(HOUR, 2 * HOUR),
        election(-2 * HOUR, HOUR),
        election(-5 * HOUR, -3 * HOUR),
      ]),
    ).toEqual([
      { status: "active_preElectionCountdown", count: 1 },
      { status: "active_election_live", count: 2 },
      { status: "active_election_ended", count: 3 },
    ]);
  });

  it("leaves out statuses that no election has", () => {
    expect(countElectionStatuses([election(-HOUR, HOUR)])).toEqual([
      { status: "active_election_live", count: 1 },
    ]);
    expect(countElectionStatuses([])).toEqual([]);
  });

  it("leaves out elections that ended over a week ago", () => {
    const endedAWeekAgo = election(-WEEK - HOUR, -WEEK);
    const endedEarlier = election(-WEEK - HOUR, -WEEK - 1);

    expect(countElectionStatuses([endedAWeekAgo, endedEarlier])).toEqual([
      { status: "active_election_ended", count: 1 },
    ]);
  });

  it("counts an election that has been live for over a week", () => {
    expect(countElectionStatuses([election(-2 * WEEK, HOUR)])).toEqual([
      { status: "active_election_live", count: 1 },
    ]);
  });
});
