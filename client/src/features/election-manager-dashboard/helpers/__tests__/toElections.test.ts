import {
  createElectionResponse,
  hoursFromNow,
} from "features/election-manager-dashboard/__tests__/testData";

import { toElections } from "../toElections";

describe("toElections", () => {
  it("lists live elections first, then upcoming, unscheduled and concluded ones", () => {
    const elections = toElections([
      createElectionResponse({
        name: "ended first",
        status: "active_election_ended",
        endDate: hoursFromNow(-9),
      }),
      createElectionResponse({
        name: "ended last",
        status: "active_election_ended",
        endDate: hoursFromNow(-1),
      }),
      createElectionResponse({ name: "no dates" }),
      createElectionResponse({
        name: "opens later",
        status: "active_preElectionCountdown",
        startDate: hoursFromNow(9),
      }),
      createElectionResponse({
        name: "opens sooner",
        status: "active_preElectionCountdown",
        startDate: hoursFromNow(1),
      }),
      createElectionResponse({
        name: "closes later",
        status: "active_election_live",
        endDate: hoursFromNow(9),
      }),
      createElectionResponse({
        name: "closes sooner",
        status: "active_election_live",
        endDate: hoursFromNow(1),
      }),
    ]);

    expect(elections.map(({ name, status }) => [name, status])).toEqual([
      ["closes sooner", "live"],
      ["closes later", "live"],
      ["opens sooner", "upcoming"],
      ["opens later", "upcoming"],
      ["no dates", "not-scheduled"],
      ["ended last", "concluded"],
      ["ended first", "concluded"],
    ]);
  });

  it("removes a trailing slash from the election's link", () => {
    const [election] = toElections([
      createElectionResponse({ short_link: "https://vote.example/short123/" }),
    ]);
    expect(election.url).toBe("https://vote.example/short123");
  });
});
