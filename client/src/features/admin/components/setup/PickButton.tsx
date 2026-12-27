import type { LucideIcon } from "lucide-react";

import styles from "./Setup.module.css";

interface PickButtonProps {
  icon: LucideIcon;
  name: string;
  note?: string;
  isPicked: boolean;
  onPick: () => void;
}

/** One choice in a list. It stays pressed in while it is the picked one. */
export default function PickButton({
  icon: Icon,
  name,
  note,
  isPicked,
  onPick,
}: PickButtonProps) {
  return (
    <button
      type="button"
      className={styles.pick}
      aria-pressed={isPicked}
      onClick={onPick}
    >
      <Icon size={18} aria-hidden="true" />
      <span className={styles.pickName}>{name}</span>
      {note && <span className={styles.pickNote}>{note}</span>}
    </button>
  );
}
