import { getPositionResult } from "features/results/helpers/getPositionResult";

import { createPosition } from "../testData/votes";

const getResult = (votes: Record<string, number>) =>
  getPositionResult(createPosition("President", votes));

describe("getPositionResult", () => {
  it("ranks contestants by votes without changing the order of the original", () => {
    const category = createPosition("President", {
      "Ashley Ava": 0,
      "Steve Carter": 1,
      "West Andrew": 3,
    });
    const { contestants, leaders, totalVotes } = getPositionResult(category);

    expect(
      contestants.map(({ name, votes, share, place }) => [
        name,
        votes,
        share,
        place,
      ]),
    ).toEqual([
      ["West Andrew", 3, 0.75, 1],
      ["Steve Carter", 1, 0.25, 2],
      ["Ashley Ava", 0, 0, 3],
    ]);
    expect(leaders.map(({ name }) => name)).toEqual(["West Andrew"]);
    expect(totalVotes).toBe(4);
    expect(category.contestants[0].surname).toBe("Ashley");
  });

  it("gives everyone with the most votes the first place", () => {
    const { contestants, leaders } = getResult({
      "Obi Ada": 2,
      "Eze Tolu": 1,
      "Musa Bola": 2,
    });
    expect(leaders.map(({ name }) => name)).toEqual(["Obi Ada", "Musa Bola"]);
    expect(contestants.map(({ place }) => place)).toEqual([1, 1, 3]);
  });

  it("gives everyone on the dial another color", () => {
    const { contestants } = getResult({
      "Obi Ada": 2,
      "Musa Bola": 2,
      "Eze Tolu": 1,
    });
    expect(new Set(contestants.map(({ color }) => color)).size).toBe(3);
  });

  it("has no leaders or places when nobody voted", () => {
    const { contestants, leaders } = getResult({
      "Obi Ada": 0,
      "Musa Bola": 0,
    });
    expect(leaders).toEqual([]);
    expect(contestants.map(({ share, place }) => [share, place])).toEqual([
      [0, null],
      [0, null],
    ]);
  });
});
