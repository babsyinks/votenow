import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import type { MoveControls } from "features/election-manager-dashboard/helpers/positionEditor";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { PositionMoveButtons } from "./PositionMoveButtons";

interface PositionItemProps extends MoveControls {
  position: string;
  isLocked: boolean;
  /** Returns whether the new name was accepted. */
  onRename: (name: string) => boolean;
  onRemove: () => void;
}

export const PositionItem = ({
  position,
  isLocked,
  onRename,
  onRemove,
  ...moveControls
}: PositionItemProps) => {
  const [draft, setDraft] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft !== null && onRename(draft.trim())) setDraft(null);
  };

  if (draft !== null) {
    return (
      <li>
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            aria-label={`New name for ${position}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setDraft(null);
            }}
            autoFocus
          />
          <Button type="submit" size="icon" aria-label="Save name">
            <Check aria-hidden="true" />
          </Button>
        </form>
      </li>
    );
  }
  return (
    <li className="flex min-h-14 flex-wrap items-center justify-between gap-x-2 rounded-2xl bg-blue-50 p-1.5 sm:flex-nowrap">
      <PositionMoveButtons position={position} {...moveControls} />
      <span className="order-first min-w-0 basis-full break-words px-2.5 pt-1.5 font-bold sm:order-none sm:flex-1 sm:basis-0 sm:p-0">
        {position}
      </span>
      {isLocked ? (
        <span className="shrink-0 pr-3 text-sm text-muted-foreground">
          Has contestants
        </span>
      ) : (
        <span className="flex shrink-0">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Rename ${position}`}
            onClick={() => setDraft(position)}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${position}`}
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </span>
      )}
    </li>
  );
};
