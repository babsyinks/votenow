import { getDialBackground } from "features/results/helpers/getDialBackground";
import { getPositionResult } from "features/results/helpers/getPositionResult";

import { createPosition } from "../testData/votes";

const GROOVE = "var(--palette-blue-faded)";
const getBackground = (votes: Record<string, number>) =>
  getDialBackground(
    getPositionResult(createPosition("President", votes)).contestants,
  );

describe("getDialBackground", () => {
  it("divides the ring by votes, with a gap after each contestant", () => {
    expect(getBackground({ "Obi Ada": 3, "Musa Bola": 1, "Eze Tolu": 0 })).toBe(
      `conic-gradient(#1d4ed8 0deg 267deg, ${GROOVE} 267deg 270deg, ` +
        `#8fb0f5 270deg 357deg, ${GROOVE} 357deg 360deg, ${GROOVE} 360deg 360deg)`,
    );
  });

  it("leaves no gap when one contestant has every vote", () => {
    expect(getBackground({ "Obi Ada": 2, "Musa Bola": 0 })).toContain(
      "#1d4ed8 0deg 360deg",
    );
  });

  it("still shows contestants whose part is smaller than the gap", () => {
    expect(getBackground({ "Obi Ada": 359, "Musa Bola": 1 })).toContain(
      "#8fb0f5 359deg 359.5deg",
    );
  });

  it("is empty when nobody voted", () => {
    expect(getBackground({ "Obi Ada": 0 })).toBe(
      `conic-gradient(${GROOVE} 0deg 360deg)`,
    );
  });
});
