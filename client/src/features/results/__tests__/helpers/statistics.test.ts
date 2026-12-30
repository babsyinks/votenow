import { getClosestRace, getMargin } from "features/results/helpers/getMargin";
import { getParticipation } from "features/results/helpers/getParticipation";
import { getPositionResult } from "features/results/helpers/getPositionResult";
import { getSpread } from "features/results/helpers/getSpread";

import { createPosition } from "../testData/votes";

describe("getSpread", () => {
  it("returns the mean and the standard deviation of all figures", () => {
    expect(getSpread([2, 4, 4, 4, 5, 5, 7, 9])).toEqual({
      mean: 5,
      deviation: 2,
    });
  });

  it("returns 0 without figures", () => {
    expect(getSpread([])).toEqual({ mean: 0, deviation: 0 });
  });
});

describe("getParticipation", () => {
  it("counts everyone once, and how many positions they voted for", () => {
    const participation = getParticipation([
      createPosition("president", { "Obi Ada": 3, "Eze Tolu": 1 }),
      createPosition("treasurer", { "Musa Kemi": 2 }),
    ]);
    expect(participation).toEqual({
      voterCount: 4,
      completeCount: 2,
      votesPerVoter: { mean: 1.5, deviation: 0.5 },
      positions: [
        { position: "president", voters: 4, skipped: 0, share: 1 },
        { position: "treasurer", voters: 2, skipped: 2, share: 0.5 },
      ],
      votersPerPosition: { mean: 3, deviation: 1 },
    });
  });

  it("works when nobody voted", () => {
    const { voterCount, completeCount, positions } = getParticipation([
      createPosition("president", { "Obi Ada": 0 }),
    ]);
    expect([voterCount, completeCount]).toEqual([0, 0]);
    expect(positions[0]).toMatchObject({ voters: 0, skipped: 0, share: 0 });
  });
});

describe("getMargin", () => {
  const getResult = (votes: Record<string, number>, position = "president") =>
    getPositionResult(createPosition(position, votes));

  it("compares the first contestant with the second", () => {
    const result = getResult({ "Obi Ada": 1, "Eze Tolu": 5, "Musa Kemi": 4 });
    const margin = getMargin(result);
    expect(margin?.votes).toBe(1);
    expect(margin?.share).toBeCloseTo(0.1);
  });

  it.each([
    ["nobody else stood", { "Obi Ada": 3 }],
    ["nobody voted", { "Obi Ada": 0, "Eze Tolu": 0 }],
  ])("returns null when %s", (_, votes) => {
    expect(getMargin(getResult(votes as Record<string, number>))).toBeNull();
  });

  it("finds the closest races, and prefers a tie", () => {
    const wide = getResult({ "Obi Ada": 9, "Eze Tolu": 1 }, "president");
    const close = getResult({ "Obi Ada": 3, "Eze Tolu": 2 }, "treasurer");
    const alsoClose = getResult({ "Obi Ada": 6, "Eze Tolu": 4 }, "secretary");
    const narrow = getResult({ "Obi Ada": 501, "Eze Tolu": 500 }, "auditor");
    const tie = getResult({ "Obi Ada": 1, "Eze Tolu": 1 }, "clerk");
    const getPositions = (...results: ReturnType<typeof getResult>[]) =>
      getClosestRace(results)?.positions;

    expect(getPositions(wide, close, alsoClose)).toEqual([
      "treasurer",
      "secretary",
    ]);
    expect(getPositions(narrow, tie)).toEqual(["clerk"]);
    expect(getClosestRace([getResult({ "Obi Ada": 3 })])).toBeNull();
  });
});
