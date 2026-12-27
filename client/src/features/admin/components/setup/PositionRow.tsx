import type { MoveControls } from "features/election-manager-dashboard/helpers/positionEditor";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import PositionMoveButtons from "./PositionMoveButtons";
import styles from "./Positions.module.css";
import adminStyles from "../users/AdminUsers.module.css";

interface PositionRowProps extends MoveControls {
  position: string;
  isLocked: boolean;
  /** Returns whether the new name was accepted. */
  onRename: (name: string) => boolean;
  onRemove: () => void;
}

/** One position on the list. It can be renamed or removed until it has contestants. */
export default function PositionRow({
  position,
  isLocked,
  onRename,
  onRemove,
  ...moveControls
}: PositionRowProps) {
  const [draft, setDraft] = useState<string | null>(null);

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (draft !== null && onRename(draft.trim())) setDraft(null);
  };

  if (draft !== null) {
    return (
      <li>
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
    <li className={styles.row}>
      <PositionMoveButtons position={position} {...moveControls} />
      <span className={styles.name}>{position}</span>
      {isLocked ? (
        <span className={styles.note}>Has contestants</span>
      ) : (
        <span className={styles.buttons}>
          <button
            type="button"
            className={styles.icon}
            aria-label={`Rename ${position}`}
            onClick={() => setDraft(position)}
          >
            <Pencil size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.icon} ${styles.remove}`}
            aria-label={`Remove ${position}`}
            onClick={onRemove}
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </span>
      )}
    </li>
  );
}
