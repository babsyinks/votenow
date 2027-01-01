import type { ContestantResult } from "../types/positionResult.type";

const GROOVE = "var(--palette-blue-faded)";
const GAP_DEGREES = 3;

/** A part of the ring: a contestant, or everyone who voted. */
export type DialPart = Pick<ContestantResult, "votes" | "share" | "color">;

/** Returns a CSS background that divides a ring between its parts by their votes. */
export const getDialBackground = (all: DialPart[]) => {
  const voted = all.filter(({ votes }) => votes > 0);
  // Someone with every vote gets the whole ring
  const gap = voted.length > 1 ? GAP_DEGREES : 0;
  let angle = 0;

  const parts = voted.flatMap(({ color, share }) => {
    const start = angle;
    angle += share * 360;
    // Even a few votes out of thousands stay visible
    const end = Math.max(angle - gap, start + (angle - start) / 2);
    return [
      `${color} ${start}deg ${end}deg`,
      `${GROOVE} ${end}deg ${angle}deg`,
    ];
  });
  return `conic-gradient(${[...parts, `${GROOVE} ${angle}deg 360deg`].join(", ")})`;
};
