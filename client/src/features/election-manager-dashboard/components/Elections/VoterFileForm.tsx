import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import type { UseAxiosReturn } from "hooks/useAxios";
import { Upload } from "lucide-react";
import { toast } from "sonner";

type SaveRequest = Parameters<UseAxiosReturn["triggerRequest"]>[0];

interface VoterFileFormProps<TSaved extends { addedCount: number }> {
  /** Where to send the file. */
  url: string;
  /** Says what the file should look like. */
  hint: string;
  isSaving: boolean;
  /** Why the last file could not be imported. */
  errorMessage?: string;
  onFileChange: () => void;
  /** Resolves to null when the file could not be imported. */
  onSave: (request: SaveRequest) => Promise<TSaved | null>;
  /** Says which rows were left out, if any. */
  describeSkipped: (saved: TSaved) => string | undefined;
}

export const VoterFileForm = <TSaved extends { addedCount: number }>({
  url,
  hint,
  isSaving,
  errorMessage,
  onFileChange,
  onSave,
  describeSkipped,
}: VoterFileFormProps<TSaved>) => {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const saved = await onSave({
      params: { method: "POST", url, data: new FormData(form) },
      useDefaultJsonHeader: false,
    });
    if (!saved) return;

    const { addedCount } = saved;
    const description = describeSkipped(saved);
    if (addedCount > 0) {
      const voters = addedCount === 1 ? "voter" : "voters";
      toast.success(`${addedCount} ${voters} added`, { description });
    } else {
      toast.info("Nobody new was added from this file", { description });
    }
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
          onChange={onFileChange}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby="voterFileHint"
        />
        <Button type="submit" disabled={isSaving} aria-busy={isSaving}>
          <Upload aria-hidden="true" />
          {isSaving ? "Importing..." : "Import"}
        </Button>
      </div>
      <FormError message={errorMessage} />
      <p id="voterFileHint" className="text-sm text-muted-foreground">
        {hint}
      </p>
    </form>
  );
};
