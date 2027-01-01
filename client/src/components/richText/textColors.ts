/** The colors text can have besides its own. All are easy to read on white and on soft blue. */
export const TEXT_COLORS = [
  { name: "Navy", value: "#0f2a6b" },
  { name: "Blue", value: "#1d4ed8" },
  { name: "Teal", value: "#0f766e" },
  { name: "Green", value: "#166534" },
  { name: "Orange", value: "#9a3412" },
  { name: "Red", value: "#b91c1c" },
  { name: "Pink", value: "#be185d" },
  { name: "Purple", value: "#7e22ce" },
  { name: "Grey", value: "#475569" },
];

const toHex = (color: string): string => {
  const parts = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(color)?.slice(1);
  if (!parts) return color.toLowerCase();
  return `#${parts.map((part) => Number(part).toString(16).padStart(2, "0")).join("")}`;
};

/** Returns the color of the list that a CSS color stands for, or null when it is another one. */
export const findTextColor = (color: string): string | null =>
  TEXT_COLORS.find(({ value }) => value === toHex(color))?.value ?? null;
