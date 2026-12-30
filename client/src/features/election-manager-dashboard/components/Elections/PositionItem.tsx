import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  describeContestantCount,
  warnAboutPosition,
} from "features/election-manager-dashboard/helpers/deletionWarnings";
import type { MoveControls } from "features/election-manager-dashboard/helpers/positionEditor";
import { useDraggablePosition } from "features/election-manager-dashboard/hooks/useDraggablePosition";
import { cn } from "features/election-manager-dashboard/lib/utils";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { PositionMoveButtons } from "./PositionMoveButtons";
import { PositionRenameForm } from "./PositionRenameForm";

interface PositionItemProps extends MoveControls {
  position: string;
  contestantCount: number;
  /** Returns whether the new name was accepted. */
  onRename: (name: string) => boolean;
  onDelete: () => void;
}

/** One position on a PositionList. It can be dragged by its handle. */
export const PositionItem = ({
  position,
  contestantCount,
  onRename,
  onDelete,
  ...moveControls
}: PositionItemProps) => {
  const [isRenaming, setIsRenaming] = useState(false);
  const { isDragging, rowProps, handleProps } = useDraggablePosition(position);

  if (isRenaming) {
    return (
      <li {...rowProps}>
        <PositionRenameForm
          position={position}
          onRename={onRename}
          onClose={() => setIsRenaming(false)}
        />
      </li>
    );
  }
  return (
    <li
      {...rowProps}
      className={cn(
        "flex min-h-14 flex-wrap items-center justify-between gap-x-2 rounded-2xl bg-blue-50 p-1.5",
        "motion-reduce:!transition-none sm:flex-nowrap",
        isDragging && "relative z-10 shadow-lg ring-2 ring-primary",
      )}
    >
      <Button
        {...handleProps}
        variant="ghost"
        size="icon"
        className="order-first cursor-grab touch-none active:cursor-grabbing sm:order-none"
      >
        <GripVertical aria-hidden="true" />
      </Button>
      <PositionMoveButtons position={position} {...moveControls} />
      <span className="order-first min-w-0 grow basis-[calc(100%-3.25rem)] break-words font-bold sm:order-none sm:basis-0">
        {position}
      </span>
      <span className="flex shrink-0 items-center">
        {contestantCount > 0 && (
          <span className="pr-2 text-sm text-muted-foreground">
            {describeContestantCount(contestantCount)}
          </span>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Rename ${position}`}
          onClick={() => setIsRenaming(true)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <DeleteDialog
          trigger={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${position}`}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          }
          {...warnAboutPosition(position, contestantCount)}
          onConfirm={onDelete}
        />
      </span>
    </li>
  );
};
