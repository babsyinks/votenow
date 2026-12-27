import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import {
  VOTERS_URL,
  type SaveVoters,
} from "features/election-manager-dashboard/hooks/useElectionVoters";
import { Upload } from "lucide-react";
import { toast } from "sonner";

interface VoterFileFormProps {
  electionId: string;
  isSaving: boolean;
  onSave: SaveVoters;
}

export const VoterFileForm = ({
  electionId,
  isSaving,
  onSave,
}: VoterFileFormProps) => {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const saved = await onSave({
      params: {
        method: "POST",
        url: `${VOTERS_URL}/import?electionId=${encodeURIComponent(electionId)}`,
        data: new FormData(form),
      },
      useDefaultJsonHeader: false,
    });
    if (!saved) return;

    const { addedCount, skippedCount } = saved;
    toast.success(
      addedCount === 0
        ? "Everyone in this file is already on the list"
        : `${addedCount} ${addedCount === 1 ? "voter" : "voters"} added`,
      {
        description: skippedCount
          ? `Rows skipped because they have no valid email: ${skippedCount}`
          : undefined,
      },
    );
    form.reset();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Label htmlFor="voterFile">Excel (.xlsx) or CSV file</Label>
      <div className="flex gap-2">
        <Input
          id="voterFile"
          name="file"
          type="file"
          accept=".xlsx,.csv"
          required
          aria-describedby="voterFileHint"
        />
        <Button type="submit" disabled={isSaving}>
          <Upload aria-hidden="true" />
          {isSaving ? "Importing..." : "Import"}
        </Button>
      </div>
      <p id="voterFileHint" className="text-sm text-muted-foreground">
        Voters are read from the column titled &quot;Email&quot;. The responses
        to a Google Form work too: download them as a CSV file.
      </p>
    </form>
  );
};
