import { describeVotingDates } from "features/contestants/helpers/describeVotingDates";
import { vi } from "vitest";

describe("describeVotingDates", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2027, 0, 15, 12, 0) });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const describeDays = (start: number, end: number) =>
    describeVotingDates({
      startDate: new Date(2027, 0, start, 9, 30).toISOString(),
      endDate: new Date(2027, 0, end, 17, 0).toISOString(),
    });

  it("says what happens next, or what happened last", () => {
    expect(describeDays(20, 22)).toBe("Voting opens on Jan 20, 2027, 9:30 AM.");
    expect(describeDays(14, 16)).toBe(
      "Voting closes on Jan 16, 2027, 5:00 PM.",
    );
    expect(describeDays(10, 12)).toBe(
      "Voting closed on Jan 12, 2027, 5:00 PM.",
    );
  });

  it("says when there are no dates yet", () => {
    expect(describeVotingDates({ startDate: null, endDate: null })).toBe(
      "Voting has no dates yet.",
    );
  });
});
