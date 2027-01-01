import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import {
  RenameDialog,
  type RenameKind,
} from "features/election-manager-dashboard/components/Dialogs/RenameDialog";
import type { DeletionWarning } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import styles from "./Managed.module.css";
import adminStyles from "../users/AdminUsers.module.css";

interface ManagedRowProps {
  name: string;
  /** What helps tell it apart from others, shown under the name. */
  details: string;
  badge?: ReactNode;
  kind: RenameKind;
  warning: DeletionWarning;
  isSaving: boolean;
  /** Resolves to whether the new name was saved. */
  onRename: (name: string) => Promise<boolean>;
  /** Why the last name was not saved, for this row or another. */
  renameError?: string;
  onDelete: () => void | Promise<unknown>;
  /** Any other buttons, shown between these two. */
  children?: ReactNode;
}

/** One organization or election on a list, with buttons to change and delete it. */
export default function ManagedRow({
  name,
  details,
  badge,
  kind,
  warning,
  isSaving,
  onRename,
  renameError,
  onDelete,
  children,
}: ManagedRowProps) {
  return (
    <li className={adminStyles.row}>
      <div className={adminStyles.organization}>
        {name}
        <p className={adminStyles.hint}>{details}</p>
      </div>
      {badge}
      <div className={styles.actions}>
        <RenameDialog
          trigger={
            <button
              type="button"
              className={adminStyles.secondary}
              disabled={isSaving}
              aria-label={`Rename ${name}`}
            >
              <Pencil size={18} aria-hidden="true" />
              Rename
            </button>
          }
          name={name}
          kind={kind}
          onRename={onRename}
          renameError={renameError}
        />
        {children}
        <DeleteDialog
          trigger={
            <button
              type="button"
              className={styles.danger}
              disabled={isSaving}
              aria-label={`Delete ${name}`}
            >
              <Trash2 size={18} aria-hidden="true" />
              Delete
            </button>
          }
          {...warning}
          onConfirm={onDelete}
        />
      </div>
    </li>
  );
}
