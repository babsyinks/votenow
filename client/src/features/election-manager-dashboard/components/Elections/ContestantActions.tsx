import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "features/election-manager-dashboard/components/ui/Dialog";
import { warnAboutContestant } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { useManagementActions } from "features/election-manager-dashboard/hooks/useManagementActions";
import type { StandingContestant } from "features/election-manager-dashboard/types/election.type";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { ContestantForm } from "./ContestantForm";

interface ContestantActionsProps {
  electionId: string;
  positions: string[];
  contestant: StandingContestant;
  /** Called after the contestant is edited or deleted. */
  onChange: () => void;
}

/** The buttons for editing and deleting a contestant. Both open a dialog. */
export const ContestantActions = ({
  electionId,
  positions,
  contestant,
  onChange,
}: ContestantActionsProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const { isSaving, deleteContestant } = useManagementActions();
  const name = `${contestant.firstname} ${contestant.surname}`;

  const handleDelete = async () => {
    if (await deleteContestant(electionId, contestant)) onChange();
  };

  return (
    <span className="flex justify-end">
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Edit ${name}`}>
            <Pencil aria-hidden="true" />
          </Button>
        </DialogTrigger>
        <DialogContent className="dash max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit {name}</DialogTitle>
            <DialogDescription>
              Contestants can be changed until voting opens.
            </DialogDescription>
          </DialogHeader>
          <ContestantForm
            electionId={electionId}
            positions={positions}
            contestant={contestant}
            onSaved={onChange}
            onClose={() => setIsEditing(false)}
          />
        </DialogContent>
      </Dialog>
      <DeleteDialog
        trigger={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${name}`}
            disabled={isSaving}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        }
        {...warnAboutContestant(name, contestant.position)}
        onConfirm={handleDelete}
      />
    </span>
  );
};
