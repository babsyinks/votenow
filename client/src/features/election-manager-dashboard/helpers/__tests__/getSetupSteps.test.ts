import {
  createContestant,
  createElection,
  hoursFromNow,
} from "features/election-manager-dashboard/__tests__/testData";

import { describeRemainingSetup } from "../getSetupSteps";

const dates = { startDate: hoursFromNow(24), endDate: hoursFromNow(48) };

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
