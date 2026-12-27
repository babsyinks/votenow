import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

interface PositionItemProps {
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
    <li className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-blue-50 py-1.5 pl-4 pr-1.5">
      <span className="min-w-0 break-words font-bold">{position}</span>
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
