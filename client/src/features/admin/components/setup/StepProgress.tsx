import { Check } from "lucide-react";
import type { CSSProperties } from "react";

import styles from "./Setup.module.css";

export interface Step {
  label: string;
  /** What was chosen in this step. */
  value: string;
  /** Whether the steps before it are done, so it can be opened. */
  isReachable: boolean;
}

interface StepProgressProps {
  steps: Step[];
  /** The number of the open step, starting from 1. */
  current: number;
  onSelect: (step: number) => void;
}

/** Shows how far along the admin is, and opens a step when it is pressed. */
export default function StepProgress({
  steps,
  current,
  onSelect,
}: StepProgressProps) {
  const stepCount = { "--step-count": steps.length } as CSSProperties;
  const progress = ((current - 1) / (steps.length - 1)) * 100;

  return (
    <div className={styles.progress} style={stepCount}>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.trackFill} style={{ width: `${progress}%` }} />
      </div>
      <ol className={styles.steps}>
        {steps.map(({ label, value, isReachable }, index) => {
          const number = index + 1;
          return (
            <li key={label}>
              <button
                type="button"
                className={styles.step}
                aria-current={number === current ? "step" : undefined}
                disabled={!isReachable}
                onClick={() => onSelect(number)}
              >
                <span className={styles.knob} aria-hidden="true">
                  {number < current ? <Check size={22} /> : number}
                </span>
                <span className={styles.stepLabel}>{label}</span>
                <span className={styles.stepValue}>{value}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
