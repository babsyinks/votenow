import type { Spread } from "./getSpread";

/** Leaves at most one decimal, as in 2.7. */
export const roundFigure = (figure: number) => Math.round(figure * 10) / 10;

/** Returns a figure with at most one decimal, e.g. "2.7" or "1,284". */
export const formatFigure = (figure: number) =>
  roundFigure(figure).toLocaleString("en");

/** Puts a standard deviation in words, e.g. "give or take 0.5 (standard deviation)". */
export const describeDeviation = ({ deviation }: Spread) =>
  `give or take ${formatFigure(deviation)} (standard deviation)`;
