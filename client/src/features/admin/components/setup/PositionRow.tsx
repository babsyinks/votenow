import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import {
  describeContestantCount,
  warnAboutPosition,
} from "features/election-manager-dashboard/helpers/deletionWarnings";
import type { MoveControls } from "features/election-manager-dashboard/helpers/positionEditor";
import { useDraggablePosition } from "features/election-manager-dashboard/hooks/useDraggablePosition";
import { Check, GripVertical, Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import PositionMoveButtons from "./PositionMoveButtons";
import styles from "./Positions.module.css";
import adminStyles from "../users/AdminUsers.module.css";

interface PositionRowProps extends MoveControls {
  position: string;
  contestantCount: number;
  /** Whether it can't be renamed or deleted any more. */
  isLocked: boolean;
  /** Returns whether the new name was accepted. */
  onRename: (name: string) => boolean;
  onDelete: () => void;
}

/** One position on the list. It can be moved, renamed, and deleted once it has no contestants. */
export default function PositionRow({
  position,
  contestantCount,
  isLocked,
  onRename,
  onDelete,
  ...moveControls
}: PositionRowProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const { isDragging, rowProps, handleProps } = useDraggablePosition(position);

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (draft !== null && onRename(draft.trim())) setDraft(null);
  };

  if (draft !== null) {
    return (
      <li {...rowProps}>
        <form onSubmit={save} className={styles.rename}>
          <input
            aria-label={`New name for ${position}`}
            className={adminStyles.input}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setDraft(null)}
            autoFocus
          />
          <button type="submit" className={styles.icon} aria-label="Save name">
            <Check size={18} aria-hidden="true" />
          </button>
        </form>
      </li>
    );
  }
  return (
    <li
      {...rowProps}
      className={`${styles.row} ${isDragging ? styles.dragged : ""}`}
    >
      <button
        {...handleProps}
        type="button"
        className={`${styles.icon} ${styles.handle}`}
      >
        <GripVertical size={18} aria-hidden="true" />
      </button>
      <PositionMoveButtons position={position} {...moveControls} />
      <span className={styles.name}>{position}</span>
      {contestantCount > 0 && (
        <span className={styles.note}>
          {describeContestantCount(contestantCount)}
        </span>
      )}
      {!isLocked && (
        <span className={styles.buttons}>
          <button
            type="button"
            className={styles.icon}
            aria-label={`Rename ${position}`}
            onClick={() => setDraft(position)}
          >
            <Pencil size={18} aria-hidden="true" />
          </button>
          <DeleteDialog
            trigger={
              <button
                type="button"
                className={`${styles.icon} ${styles.remove}`}
                aria-label={`Delete ${position}`}
              >
                <Trash2 size={18} aria-hidden="true" />
              </button>
            }
            {...warnAboutPosition(position, contestantCount)}
            onConfirm={onDelete}
          />
        </span>
      )}
    </li>
  );
}
