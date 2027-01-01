import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import {
  KEY_VOTERS_URL,
  nameVoter,
} from "features/election-manager-dashboard/helpers/keyDelivery";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import { Plus } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";

const FIELDS = [
  { key: "name", label: "Name", type: "text" },
  { key: "phone", label: "Phone number", type: "tel" },
  { key: "email", label: "Email", type: "email" },
] as const;

const EMPTY = { name: "", phone: "", email: "" };

interface KeyVoterFormProps {
  electionId: string;
  onAdded: () => void;
}

export const KeyVoterForm = ({ electionId, onAdded }: KeyVoterFormProps) => {
  const id = useId();
  const [voter, setVoter] = useState(EMPTY);
  const { isSaving, send, errorMessage, clearError } = useChangeRequest();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const saved = await send({
      params: {
        method: "POST",
        url: KEY_VOTERS_URL,
        data: { electionId, ...voter },
      },
    });
    if (!saved) return;
    const { name, phone, email } = voter;
    toast.success(
      `${nameVoter({ name: name || null, phone: phone || null, email })} was added`,
    );
    setVoter(EMPTY);
    onAdded();
  };

  return (
    <form
      onSubmit={handleSubmit}
      onChange={clearError}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {FIELDS.map(({ key, label, type }) => (
          <div key={key} className="flex flex-col gap-2">
            <Label htmlFor={`${id}-${key}`}>{label}</Label>
            <Input
              id={`${id}-${key}`}
              type={type}
              value={voter[key]}
              onChange={({ target }) =>
                setVoter((current) => ({ ...current, [key]: target.value }))
              }
            />
          </div>
        ))}
      </div>
      <FormError message={errorMessage} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Add a phone number, an email or both. They get their codes there.
        </p>
        <Button
          type="submit"
          disabled={isSaving || !Object.values(voter).some(Boolean)}
          aria-busy={isSaving}
        >
          <Plus aria-hidden="true" />
          Add
        </Button>
      </div>
    </form>
  );
};
