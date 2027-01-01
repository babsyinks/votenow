import styles from "./ChoiceTabs.module.css";

export interface ChoiceTabsProps {
  /** What is chosen, for screen readers. */
  label: string;
  choices: string[];
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
}

/** A button for each thing that can be shown, such as the election's positions. */
export default function ChoiceTabs({
  label,
  choices,
  currentIndex,
  setCurrentIndex,
}: ChoiceTabsProps) {
  return (
    <div role="group" aria-label={label} className={styles.tabs}>
      {choices.map((choice, index) => (
        <button
          key={choice}
          type="button"
          className={styles.tab}
          aria-pressed={index === currentIndex}
          onClick={() => setCurrentIndex(index)}
        >
          {choice}
        </button>
      ))}
    </div>
  );
}
