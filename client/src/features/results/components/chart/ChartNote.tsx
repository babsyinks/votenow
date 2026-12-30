import type { TooltipProps } from "recharts";

import styles from "./ChartNote.module.css";

/** One bar or slice. */
export interface ChartRow {
  name: string;
  votes: number;
  /** What it says when someone points at it: a figure, and what the figure is about. */
  note: { figure: string; about: string };
}

/** Says more about the bar or slice that someone points at. */
export default function ChartNote({
  active,
  payload,
}: TooltipProps<number, string>) {
  const row = payload?.[0]?.payload as ChartRow | undefined;
  if (!active || !row) return null;
  return (
    <div className={styles.note}>
      <strong>{row.note.figure}</strong>
      <span>{row.note.about}</span>
    </div>
  );
}
