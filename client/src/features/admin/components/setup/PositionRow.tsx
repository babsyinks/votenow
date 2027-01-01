import FormError from "components/ui/FormError";
import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import {
  describeContestantCount,
  warnAboutPosition,
} from "features/election-manager-dashboard/helpers/deletionWarnings";
import type {
  MoveControls,
  SubmitPositionName,
} from "features/election-manager-dashboard/helpers/positionEditor";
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
  onRename: SubmitPositionName;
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
  const [problem, setProblem] = useState("");
  const { isDragging, rowProps, handleProps } = useDraggablePosition(position);

  const changeDraft = (name: string | null) => {
    setProblem("");
    setDraft(name);
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (draft !== null && onRename(draft.trim(), setProblem)) changeDraft(null);
  };

  if (draft !== null) {
    return (
      <li {...rowProps}>
        <form onSubmit={save}>
          <div className={styles.rename}>
            <input
              aria-label={`New name for ${position}`}
              aria-invalid={Boolean(problem)}
              className={adminStyles.input}
              value={draft}
              onChange={(event) => changeDraft(event.target.value)}
              onKeyDown={(event) => event.key === "Escape" && changeDraft(null)}
              autoFocus
            />
            <button
              type="submit"
              className={styles.icon}
              aria-label="Save name"
            >
              <Check size={18} aria-hidden="true" />
            </button>
          </div>
          <FormError message={problem} className={styles.renameError} />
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
