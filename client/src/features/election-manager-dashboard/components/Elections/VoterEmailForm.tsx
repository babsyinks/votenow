import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import {
  VOTERS_URL,
  type AddVoters,
} from "features/election-manager-dashboard/hooks/useElectionVoters";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface VoterEmailFormProps {
  electionId: string;
  isSaving: boolean;
  /** Why the last voter could not be added. */
  errorMessage?: string;
  onEmailChange: () => void;
  onSave: AddVoters;
}

export const VoterEmailForm = ({
  electionId,
  isSaving,
  errorMessage,
  onEmailChange,
  onSave,
}: VoterEmailFormProps) => {
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = await onSave({
      params: {
        method: "POST",
        url: VOTERS_URL,
        data: { electionId, emails: [email] },
      },
    });
    if (!saved) return;
    if (saved.addedCount > 0) toast.success(`${email} can now vote`);
    else toast.info(`${email} is already on the list`);
    setEmail("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Label htmlFor="voterEmail">Voter&apos;s email</Label>
      <div className="flex gap-2">
        <Input
          id="voterEmail"
          type="email"
          required
          value={email}
          onChange={(e) => {
            onEmailChange();
            setEmail(e.target.value);
          }}
          aria-invalid={Boolean(errorMessage)}
        />
        <Button type="submit" disabled={isSaving} aria-busy={isSaving}>
          <Plus aria-hidden="true" />
          Add
        </Button>
      </div>
      <FormError message={errorMessage} />
    </form>
  );
};
