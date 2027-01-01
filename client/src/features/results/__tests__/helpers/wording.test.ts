import { capitalize } from "features/results/helpers/capitalize";
import {
  describeCount,
  describePeople,
} from "features/results/helpers/describeCount";
import { describeClosestRace } from "features/results/helpers/describeMargin";
import {
  describeDeviation,
  formatFigure,
} from "features/results/helpers/describeSpread";
import { getOrdinal } from "features/results/helpers/getOrdinal";
import { getSeparator } from "features/results/helpers/getSeparator";

describe("describeCount", () => {
  it.each([
    [0, "0 votes"],
    [1, "1 vote"],
    [2, "2 votes"],
    [1284, "1,284 votes"],
  ])("describes %i as %s", (count, text) => {
    expect(describeCount(count, "vote")).toBe(text);
  });

  it("knows the plural of person", () => {
    expect(describePeople(1)).toBe("1 person");
    expect(describePeople(0)).toBe("0 people");
  });
});

describe("getOrdinal", () => {
  it.each([
    [1, "1st"],
    [2, "2nd"],
    [3, "3rd"],
    [4, "4th"],
    [11, "11th"],
    [12, "12th"],
    [21, "21st"],
  ])("describes place %i as %s", (place, text) => {
    expect(getOrdinal(place)).toBe(text);
  });
});

describe("getSeparator", () => {
  it.each([
    [["Ada"], "Ada"],
    [["Ada", "Tolu"], "Ada and Tolu"],
    [["Ada", "Tolu", "Musa"], "Ada, Tolu and Musa"],
  ])("joins %j as %s", (names, text) => {
    const parts = names.map((name, i) => getSeparator(i, names.length) + name);
    expect(parts.join("")).toBe(text);
  });
});

describe("formatFigure", () => {
  it.each([
    [3, "3"],
    [2.6667, "2.7"],
    [1284.04, "1,284"],
  ])("writes %d as %s", (figure, text) => {
    expect(formatFigure(figure)).toBe(text);
  });

  it("puts a standard deviation in words", () => {
    expect(describeDeviation({ mean: 4, deviation: 0.471 })).toBe(
      "give or take 0.5 (standard deviation)",
    );
  });
});

describe("capitalize", () => {
  it("starts every word with a capital", () => {
    expect(capitalize("vice president")).toBe("Vice President");
  });
});

describe("describeClosestRace", () => {
  const margin = { votes: 2, share: 0.125 };

  it.each([
    [
      ["vice president"],
      margin,
      "Vice President",
      "Won by 2 votes (13 percentage points)",
    ],
    [
      ["president", "treasurer"],
      margin,
      "President and Treasurer",
      "Each won by 13 percentage points",
    ],
    [
      ["a", "b", "c"],
      margin,
      "3 positions",
      "Each won by 13 percentage points",
    ],
    [["president"], { votes: 0, share: 0 }, "President", "Ended in a tie"],
    [
      ["a", "b", "c"],
      { votes: 0, share: 0 },
      "3 positions",
      "All ended in a tie",
    ],
  ])("describes %j", (positions, closest, value, children) => {
    expect(describeClosestRace({ positions, margin: closest })).toEqual({
      value,
      children,
    });
  });
});
