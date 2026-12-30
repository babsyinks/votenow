/** Returns what goes before each name in a list, as in "Ada, Tolu and Musa". */
export const getSeparator = (index: number, count: number) => {
  if (index === 0) return "";
  return index === count - 1 ? " and " : ", ";
};
