import styles from "./FigureList.module.css";

export interface Figure {
  label: string;
  value: string;
  note?: string;
}

/** Smaller figures side by side, as many as fit. */
export default function FigureList({ figures }: { figures: Figure[] }) {
  return (
    <dl className={styles.figures}>
      {figures.map(({ label, value, note }) => (
        <div key={label}>
          <dt className={styles.muted}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
          {note && <dd className={styles.muted}>{note}</dd>}
        </div>
      ))}
    </dl>
  );
}
