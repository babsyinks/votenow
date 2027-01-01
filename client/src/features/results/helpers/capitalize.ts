/** Starts every word with a capital, for places where CSS can't, e.g. "Vice President". */
export const capitalize = (text: string) =>
  text.replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
