import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import type { SubmitPositionName } from "features/election-manager-dashboard/helpers/positionEditor";
import { Check } from "lucide-react";
import { useState } from "react";

interface PositionRenameFormProps {
  position: string;
  onRename: SubmitPositionName;
  /** Called once the position is renamed, or when the manager gives up on it. */
  onClose: () => void;
}

export const PositionRenameForm = ({
  position,
  onRename,
  onClose,
}: PositionRenameFormProps) => {
  const [draft, setDraft] = useState(position);
  const [problem, setProblem] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onRename(draft.trim(), setProblem)) onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Input
          aria-label={`New name for ${position}`}
          value={draft}
          onChange={(e) => {
            setProblem("");
            setDraft(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
          }}
          aria-invalid={Boolean(problem)}
          autoFocus
        />
        <Button type="submit" size="icon" aria-label="Save name">
          <Check aria-hidden="true" />
        </Button>
      </div>
      <FormError message={problem} />
    </form>
  );
};
