import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  countMessages,
  getGroup,
  KEY_VOTERS_URL,
} from "features/election-manager-dashboard/helpers/keyDelivery";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import type {
  AppSentChannel,
  KeyVoter,
  KeyVoterList,
} from "features/election-manager-dashboard/types/keyVoter.type";
import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ChannelField } from "./ChannelField";
import { KeyWarning } from "./KeyWarning";
import { MessagePreview } from "./MessagePreview";
import { MessageSummary } from "./MessageSummary";
import { getFirstGroup, VoterGroupField } from "./VoterGroupField";

interface SendKeysFormProps {
  electionId: string;
  list: KeyVoterList;
  /** The only voter to send a key to. Without one, the form asks who gets a key. */
  voter?: KeyVoter;
  onSent: () => void;
}

export const SendKeysForm = ({
  electionId,
  list,
  voter,
  onSent,
}: SendKeysFormProps) => {
  const { voters, smsCredits, preview } = list;
  const [group, setGroup] = useState(() => getFirstGroup(voters));
  const [channels, setChannels] = useState<AppSentChannel[]>(() =>
    list.keyChannels.includes("email") ? ["email"] : [],
  );
  const [onlyTextWithoutEmail, setOnlyTextWithoutEmail] = useState(false);
  const { isSaving, send, errorMessage, clearError } = useChangeRequest<{
    queuedCount: number;
  }>();
  const recipients = voter ? [voter] : getGroup(voters, group);
  const counts = countMessages(recipients, channels, onlyTextWithoutEmail);
  const messageCount = counts.emails + counts.texts;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const sent = await send({
      params: {
        method: "POST",
        url: `${KEY_VOTERS_URL}/send`,
        data: {
          electionId,
          ...(voter ? { keyVoterId: voter.id } : { group }),
          channels,
          onlyTextWithoutEmail,
        },
      },
    });
    if (!sent) return;
    toast.success(
      `Sending keys to ${sent.queuedCount} ${sent.queuedCount === 1 ? "voter" : "voters"}`,
    );
    onSent();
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
      <ChannelField
        list={list}
        channels={channels}
        onChannelsChange={setChannels}
        onlyTextWithoutEmail={onlyTextWithoutEmail}
        onOnlyTextWithoutEmailChange={setOnlyTextWithoutEmail}
      />
      <KeyWarning
        voters={recipients.filter(({ reachableBy }) =>
          reachableBy.some((way) => channels.includes(way)),
        )}
      />
      <MessagePreview preview={preview} channels={channels} />
      <MessageSummary counts={counts} smsCredits={smsCredits} />
      <FormError message={errorMessage} />
      <Button
        type="submit"
        className="self-end"
        disabled={isSaving || messageCount === 0 || counts.texts > smsCredits}
        aria-busy={isSaving}
      >
        <Send aria-hidden="true" />
        {isSaving ? "Sending..." : "Send"}
      </Button>
    </form>
  );
};
