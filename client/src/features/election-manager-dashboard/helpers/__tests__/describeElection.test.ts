import {
  createElection,
  hoursFromNow,
} from "features/election-manager-dashboard/__tests__/testData";

import {
  describeSchedule,
  describeVotingPeriod,
  getCountdown,
  getVotedFigure,
} from "../describeElection";

// Built from local dates so the tests pass in any time zone.
const thisYear = new Date().getFullYear();
const startDate = new Date(2026, 11, 24, 9).toISOString();
const endDate = new Date(2026, 11, 28, 18).toISOString();

describe("describeElection", () => {
  it("says when voting opens, closes or closed", () => {
    const election = createElection({
      startDate: new Date(thisYear, 11, 24, 9).toISOString(),
      endDate: new Date(thisYear, 11, 28, 18).toISOString(),
    });
    expect(describeSchedule({ ...election, status: "upcoming" })).toMatch(
      /^Voting opens on \w+day 24 December at 9:00 am\.$/,
    );
    expect(describeSchedule({ ...election, status: "live" })).toMatch(
      /^Voting closes on \w+day 28 December at 6:00 pm\.$/,
    );
    expect(describeSchedule({ ...election, status: "concluded" })).toMatch(
      /^Voting closed on \w+day 28 December at 6:00 pm\.$/,
    );
    expect(describeSchedule(createElection())).toBe("No voting dates yet.");
  });

  it("names the year when it is not this one", () => {
    const election = createElection({
      status: "concluded",
      startDate: new Date(2020, 1, 1).toISOString(),
      endDate: new Date(2020, 1, 3, 12).toISOString(),
    });
    expect(describeSchedule(election)).toBe(
      "Voting closed on Monday 3 February 2020 at 12:00 pm.",
    );
  });

  it("shortens the voting period where it can", () => {
    expect(describeVotingPeriod(createElection({ startDate, endDate }))).toBe(
      "Dec 24 to Dec 28, 2026",
    );
    expect(
      describeVotingPeriod(createElection({ startDate, endDate: startDate })),
    ).toBe("Dec 24, 2026");
    expect(
      describeVotingPeriod(
        createElection({
          startDate,
          endDate: new Date(2027, 0, 2).toISOString(),
        }),
      ),
    ).toBe("Dec 24, 2026 to Jan 2, 2027");
    expect(describeVotingPeriod(createElection())).toBe("No dates yet");
  });

  it("counts down to a date and counts who voted", () => {
    expect(getCountdown(hoursFromNow(72.1))).toEqual({
      figure: "3",
      unit: "days",
    });
    expect(
      getVotedFigure(createElection({ status: "live", votedCount: 1412 })),
    ).toEqual({ figure: "1,412", caption: "people voted so far" });
    expect(
      getVotedFigure(createElection({ status: "concluded", votedCount: 1 })),
    ).toEqual({ figure: "1", caption: "person voted" });
    expect(
      getVotedFigure(
        createElection({ status: "live", votedCount: 1, voterCount: 1200 }),
      ),
    ).toEqual({ figure: "1", caption: "of 1,200 people voted so far" });
  });
});
