import { Button } from "features/election-manager-dashboard/components/ui/Button";
import type { DeletionWarning } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import DeleteDialog from "./DeleteDialog";
import { RenameDialog, type RenameKind } from "./RenameDialog";

interface RenameAndDeleteProps {
  name: string;
  kind: RenameKind;
  warning: DeletionWarning;
  isSaving: boolean;
  /** Resolves to whether the new name was saved. */
  onRename: (name: string) => Promise<boolean>;
  /** Why the last name was not saved. */
  renameError?: string;
  onDelete: () => void | Promise<unknown>;
  /** Any other buttons, shown between these two. */
  children?: ReactNode;
}

/** The buttons for changing or deleting the organization or election that is open. */
export const RenameAndDelete = ({
  name,
  kind,
  warning,
  isSaving,
  onRename,
  renameError,
  onDelete,
  children,
}: RenameAndDeleteProps) => (
  <div className="flex flex-wrap gap-2">
    <RenameDialog
      trigger={
        <Button
          variant="outline"
          size="sm"
          aria-label={`Rename ${name}`}
          disabled={isSaving}
        >
          <Pencil aria-hidden="true" />
          Rename
        </Button>
      }
      name={name}
      kind={kind}
      onRename={onRename}
      renameError={renameError}
    />
    {children}
    <DeleteDialog
      trigger={
        <Button
          variant="outline"
          size="sm"
          className="border-red-700/40 text-red-700 hover:bg-red-50 hover:text-red-800"
          aria-label={`Delete ${name}`}
          disabled={isSaving}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      }
      {...warning}
      onConfirm={onDelete}
    />
  </div>
);
