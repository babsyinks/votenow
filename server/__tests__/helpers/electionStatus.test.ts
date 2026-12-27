import { getElectionStatus } from "../../helpers/electionStatus";

const hoursFromNow = (hours: number) => new Date(Date.now() + hours * 3600000);

describe("getElectionStatus", () => {
  it.each([
    ["no timer", undefined, "inActive"],
    ["no dates", {}, "inActive"],
    [
      "only an end date in the future",
      { endDate: hoursFromNow(1) },
      "inActive",
    ],
    [
      "a start date in the future",
      { startDate: hoursFromNow(1), endDate: hoursFromNow(2) },
      "active_preElectionCountdown",
    ],
    [
      "a start date in the past and an end date in the future",
      { startDate: hoursFromNow(-1), endDate: hoursFromNow(1) },
      "active_election_live",
    ],
    [
      "an end date in the past",
      { startDate: hoursFromNow(-2), endDate: hoursFromNow(-1) },
      "active_election_ended",
    ],
  ])("handles %s", (_label, timer, expected) => {
    expect(getElectionStatus(timer)).toBe(expected);
  });
});
