export interface Spread {
  mean: number;
  /** The standard deviation: how far the figures typically are from the average. */
  deviation: number;
}

/** Returns the average of some figures and how much they differ. Both are 0 without figures. */
export const getSpread = (figures: number[]): Spread => {
  const count = figures.length || 1;
  const getMean = (values: number[]) =>
    values.reduce((sum, value) => sum + value, 0) / count;
  const mean = getMean(figures);
  return {
    mean,
    deviation: Math.sqrt(getMean(figures.map((value) => (value - mean) ** 2))),
  };
};
