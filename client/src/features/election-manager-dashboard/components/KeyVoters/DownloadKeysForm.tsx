import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  getGroup,
  KEY_VOTERS_URL,
} from "features/election-manager-dashboard/helpers/keyDelivery";
import { saveKeyFile } from "features/election-manager-dashboard/helpers/saveKeyFile";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import type {
  HandedOverKey,
  KeyVoter,
} from "features/election-manager-dashboard/types/keyVoter.type";
import { Download } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { KeyWarning } from "./KeyWarning";
import { getFirstGroup, VoterGroupField } from "./VoterGroupField";

interface DownloadKeysFormProps {
  election: Election;
  voters: KeyVoter[];
  /** The only voter to make a key for. Without one, the form asks who gets a key. */
  voter?: KeyVoter;
  onDownloaded: () => void;
}

export const DownloadKeysForm = ({
  election,
  voters,
  voter,
  onDownloaded,
}: DownloadKeysFormProps) => {
  const [group, setGroup] = useState(() => getFirstGroup(voters));
  const { isSaving, send, errorMessage, clearError } = useChangeRequest<{
    keys: HandedOverKey[];
  }>();
  const recipients = voter ? [voter] : getGroup(voters, group);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const made = await send({
      params: {
        method: "POST",
        url: `${KEY_VOTERS_URL}/file`,
        data: {
          electionId: election.id,
          ...(voter ? { keyVoterId: voter.id } : { group }),
        },
      },
    });
    if (!made) return;
    try {
      await saveKeyFile(election.name, made.keys);
      toast.success("The keys were downloaded");
    } catch {
      toast.error("The file could not be saved", {
        description: "Download the keys again. That makes new ones.",
      });
    }
    onDownloaded();
  };

  return (
    <form
      onSubmit={handleSubmit}
      onChange={clearError}
      className="flex flex-col gap-5"
    >
      {!voter && (
        <VoterGroupField voters={voters} group={group} onChange={setGroup} />
      )}
      <KeyWarning voters={recipients} />
      <FormError message={errorMessage} />
      <Button
        type="submit"
        className="self-end"
        disabled={isSaving || recipients.length === 0}
        aria-busy={isSaving}
      >
        <Download aria-hidden="true" />
        {isSaving ? "Making keys..." : "Download Excel file"}
      </Button>
    </form>
  );
};
