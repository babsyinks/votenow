import DeleteDialog from "features/election-manager-dashboard/components/Dialogs/DeleteDialog";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  KEY_VOTERS_URL,
  nameVoter,
} from "features/election-manager-dashboard/helpers/keyDelivery";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import type {
  KeyVoter,
  KeyVoterList,
} from "features/election-manager-dashboard/types/keyVoter.type";
import { Download, MessageCircle, Send, Trash2 } from "lucide-react";

import { DownloadKeysDialog } from "./DownloadKeysDialog";
import { KeyStatusBadge } from "./KeyStatusBadge";
import { SendKeysDialog } from "./SendKeysDialog";
import { WhatsAppDialog } from "./WhatsAppDialog";

interface KeyVoterItemProps {
  voter: KeyVoter;
  election: Election;
  list: KeyVoterList;
  onKeysChanged: () => void;
  onRemoved: () => void;
}

/** A voter on the list, with buttons to give them a new key and to remove them. */
export const KeyVoterItem = ({
  voter,
  election,
  list,
  onKeysChanged,
  onRemoved,
}: KeyVoterItemProps) => {
  const { isSaving, send } = useChangeRequest("The voter was not removed");
  const { keyChannels } = list;
  const name = nameVoter(voter);
  const contacts = [voter.phone, voter.email].filter(Boolean).join(", ");
  const isBusy = isSaving || voter.status === "queued";
  const dialogProps = { election, list, voter, onKeysChanged };

  /** The button that opens a dialog. `label` says what it does for this voter. */
  const renderTrigger = (label: string, Icon: typeof Send) => (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      disabled={isBusy}
    >
      <Icon aria-hidden="true" />
    </Button>
  );

  const removeVoter = async () => {
    const removed = await send(
      {
        params: {
          method: "DELETE",
          url: KEY_VOTERS_URL,
          data: { electionId: election.id, keyVoterId: voter.id },
        },
      },
      `${name} was removed`,
    );
    if (removed) onRemoved();
  };

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-blue-50 py-1.5 pl-4 pr-1.5">
      <div className="min-w-0 flex-[1_1_12rem] break-words">
        {name}
        {voter.name && contacts && (
          <p className="text-sm text-muted-foreground">{contacts}</p>
        )}
      </div>
      <KeyStatusBadge status={voter.status} />
      <div className="flex">
        {voter.reachableBy.length > 0 && (
          <SendKeysDialog
            trigger={renderTrigger(`Send a new key to ${name}`, Send)}
            {...dialogProps}
          />
        )}
        {keyChannels.includes("whatsapp") && voter.phone && (
          <WhatsAppDialog
            trigger={renderTrigger(
              `Give ${name} a new key on WhatsApp`,
              MessageCircle,
            )}
            {...dialogProps}
          />
        )}
        {keyChannels.includes("file") && (
          <DownloadKeysDialog
            trigger={renderTrigger(`Download a new key for ${name}`, Download)}
            {...dialogProps}
          />
        )}
        <DeleteDialog
          trigger={renderTrigger(`Remove ${name}`, Trash2)}
          question={`Remove ${name}?`}
          details="They can't vote any more, and any key they have stops working."
          confirmLabel="Remove"
          onConfirm={() => void removeVoter()}
        />
      </div>
    </li>
  );
};
