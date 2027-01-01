import type { MoveControls } from "features/election-manager-dashboard/helpers/positionEditor";
import { ArrowDown, ArrowUp } from "lucide-react";

import styles from "./Positions.module.css";

interface PositionMoveButtonsProps extends MoveControls {
  position: string;
}

/**
 * Moves a position up or down the list. The buttons aren't "disabled" at the ends of the list,
 * because the pressed one would lose focus there.
 */
export default function PositionMoveButtons({
  position,
  isFirst,
  isLast,
  onMove,
}: PositionMoveButtonsProps) {
  return (
    <span className={styles.buttons}>
      <button
        type="button"
        className={styles.icon}
        aria-label={`Move ${position} up`}
        aria-disabled={isFirst}
        onClick={() => onMove(-1)}
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={styles.icon}
        aria-label={`Move ${position} down`}
        aria-disabled={isLast}
        onClick={() => onMove(1)}
      >
        <ArrowDown size={18} aria-hidden="true" />
      </button>
    </span>
  );
}
