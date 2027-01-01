/** Returns a count with its noun, e.g. "1 vote" or "3 votes". */
export const describeCount = (
  count: number,
  noun: string,
  plural = `${noun}s`,
) => `${count.toLocaleString("en")} ${count === 1 ? noun : plural}`;

/** Returns a number of people, e.g. "1 person" or "3 people". */
export const describePeople = (count: number) =>
  describeCount(count, "person", "people");
