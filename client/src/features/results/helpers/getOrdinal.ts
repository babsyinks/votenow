const SUFFIXES: Record<string, string> = { one: "st", two: "nd", few: "rd" };
const rules = new Intl.PluralRules("en", { type: "ordinal" });

/** Returns a place in words, e.g. "1st" or "12th". */
export const getOrdinal = (place: number) =>
  `${place}${SUFFIXES[rules.select(place)] ?? "th"}`;
