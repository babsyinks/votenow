import {
  createContestant,
  createElection,
  hoursFromNow,
} from "features/election-manager-dashboard/__tests__/testData";

import { describeRemainingSetup, getSetupSteps } from "../getSetupSteps";

const dates = { startDate: hoursFromNow(24), endDate: hoursFromNow(48) };

describe("getSetupSteps", () => {
  it.each([
    ["email", "Open to everyone"],
    ["voter_key", "None yet"],
  ] as const)(
    "says who can vote by %s while no voters are listed",
    (signInMethod, details) => {
      const steps = getSetupSteps(createElection({ signInMethod }), []);
      expect(steps.find(({ key }) => key === "voters")).toMatchObject({
        details,
        isDone: false,
      });
    },
  );
});

describe("describeRemainingSetup", () => {
  it("lists what is left to set up", () => {
    expect(describeRemainingSetup(createElection())).toBe(
      "Schedule, positions, contestants and voters still to finish.",
    );
    expect(describeRemainingSetup(createElection(dates))).toBe(
      "Positions, contestants and voters still to finish.",
    );
    const ballot = [
      { position: "President", contestants: [createContestant("Ada")] },
    ];
    expect(describeRemainingSetup(createElection({ ...dates, ballot }))).toBe(
      "Voters still to finish.",
    );
    expect(
      describeRemainingSetup(
        createElection({ ...dates, ballot, voterCount: 3 }),
      ),
    ).toBe("Everything is ready.");
  });
});
