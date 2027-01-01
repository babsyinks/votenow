import { Button } from "features/election-manager-dashboard/components/ui/Button";
import type { MoveControls } from "features/election-manager-dashboard/helpers/positionEditor";
import { ArrowDown, ArrowUp } from "lucide-react";

interface PositionMoveButtonsProps extends MoveControls {
  position: string;
}

// Not "disabled" at the ends of the list, because the pressed button would lose focus there.
const CLASS_NAME =
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent";

export const PositionMoveButtons = ({
  position,
  isFirst,
  isLast,
  onMove,
}: PositionMoveButtonsProps) => (
  <span className="flex shrink-0">
    <Button
      variant="ghost"
      size="icon"
      className={CLASS_NAME}
      aria-label={`Move ${position} up`}
      aria-disabled={isFirst}
      onClick={() => onMove(-1)}
    >
      <ArrowUp aria-hidden="true" />
    </Button>
    <Button
      variant="ghost"
      size="icon"
      className={CLASS_NAME}
      aria-label={`Move ${position} down`}
      aria-disabled={isLast}
      onClick={() => onMove(1)}
    >
      <ArrowDown aria-hidden="true" />
    </Button>
  </span>
);
