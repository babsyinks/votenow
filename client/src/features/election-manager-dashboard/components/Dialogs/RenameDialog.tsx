import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "features/election-manager-dashboard/components/ui/Dialog";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import { Save } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";

/** What can be renamed, and what a new name does and doesn't affect. */
const HINTS = {
  organization: "Its elections, voting links and members stay the same.",
  election: "Voters will see the new name. The voting link stays the same.",
};

export type RenameKind = keyof typeof HINTS;

interface RenameDialogProps {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  name: string;
  kind: RenameKind;
  /** Resolves to whether the new name was saved. */
  onRename: (name: string) => Promise<boolean>;
}

/** Asks for a new name. It stays open when the name can't be saved, so another can be tried. */
export const RenameDialog = ({
  trigger,
  name,
  kind,
  onRename,
}: RenameDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(name);
  const [isSaving, setIsSaving] = useState(false);
  const inputId = useId();
  const newName = draft.trim();

  const handleOpenChange = (open: boolean) => {
    setDraft(name);
    setIsOpen(open);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    const isRenamed = await onRename(newName);
    setIsSaving(false);
    if (isRenamed) setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="dash sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Rename {name}</DialogTitle>
          <DialogDescription>{HINTS[kind]}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor={inputId}>New name</Label>
            <Input
              id={inputId}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              required
            />
          </div>
          <Button
            type="submit"
            className="self-end"
            disabled={isSaving || !newName || newName === name}
          >
            <Save aria-hidden="true" />
            {isSaving ? "Saving..." : "Save name"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
