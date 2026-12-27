import { ArrowLeft, ArrowRight } from "lucide-react";

import styles from "./Setup.module.css";
import adminStyles from "../users/AdminUsers.module.css";

interface StepActionsProps {
  onBack: () => void;
  onContinue: () => void;
  /** Whether the step is done, so the next one can be opened. */
  canContinue: boolean;
}

export default function StepActions({
  onBack,
  onContinue,
  canContinue,
}: StepActionsProps) {
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={`${adminStyles.secondary} ${adminStyles.back}`}
        onClick={onBack}
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Back
      </button>
      <button
        type="button"
        className={`${adminStyles.secondary} ${styles.next}`}
        disabled={!canContinue}
        onClick={onContinue}
      >
        Continue
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
