import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Check } from "lucide-react";
import { useState } from "react";

interface PositionRenameFormProps {
  position: string;
  /** Returns whether the new name was accepted. */
  onRename: (name: string) => boolean;
  /** Called once the position is renamed, or when the manager gives up on it. */
  onClose: () => void;
}

export const PositionRenameForm = ({
  position,
  onRename,
  onClose,
}: PositionRenameFormProps) => {
  const [draft, setDraft] = useState(position);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onRename(draft.trim())) onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <Input
        aria-label={`New name for ${position}`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
        autoFocus
      />
      <Button type="submit" size="icon" aria-label="Save name">
        <Check aria-hidden="true" />
      </Button>
    </form>
  );
};
