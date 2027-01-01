import {
  listPositions,
  sortByPositionOrder,
} from "../../helpers/positionOrder";

const toBallot = (...positions: string[]) =>
  positions.map((position) => ({ position }));

describe("sortByPositionOrder", () => {
  const ballot = toBallot("President", "General Secretary", "treasurer");

  it("keeps the ballot as it is when no order was saved", () => {
    expect(sortByPositionOrder(ballot, null)).toEqual(ballot);
    expect(sortByPositionOrder(ballot, undefined)).toEqual(ballot);
    expect(sortByPositionOrder(ballot, [])).toEqual(ballot);
  });

  it("follows the saved order, however positions are capitalized", () => {
    expect(
      sortByPositionOrder(ballot, [
        "general secretary",
        "Librarian",
        "Treasurer",
        "PRESIDENT",
      ]),
    ).toEqual(toBallot("General Secretary", "treasurer", "President"));
  });

  it("puts positions missing from the saved order last, without mixing them up", () => {
    expect(sortByPositionOrder(ballot, ["Treasurer"])).toEqual(
      toBallot("treasurer", "President", "General Secretary"),
    );
  });
});

describe("listPositions", () => {
  it("lists only the ballot's positions when no order was saved", () => {
    expect(listPositions(toBallot("President", "Treasurer"), null)).toEqual([
      "President",
      "Treasurer",
    ]);
  });

  it("includes saved positions without contestants, and lists none twice", () => {
    expect(
      listPositions(toBallot("president", "Chair"), ["Librarian", "President"]),
    ).toEqual(["Librarian", "President", "Chair"]);
  });
});
