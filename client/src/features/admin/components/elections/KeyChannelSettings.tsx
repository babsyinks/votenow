import { KeyHistoryDialog } from "features/election-manager-dashboard/components/KeyVoters/KeyHistoryDialog";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import { Switch } from "features/election-manager-dashboard/components/ui/Switch";
import { KEY_CHANNEL_NAMES } from "features/election-manager-dashboard/helpers/keyDelivery";
import type { KeyChannel } from "features/election-manager-dashboard/types/keyVoter.type";
import { History } from "lucide-react";
import { useId, useState } from "react";

const CHANNELS: { channel: KeyChannel; details: string }[] = [
  { channel: "email", details: "The app sends it. Managers don't see codes." },
  { channel: "sms", details: "The app sends it. Managers don't see codes." },
  {
    channel: "whatsapp",
    details: "Managers send it themselves, so they see each voter's codes.",
  },
  {
    channel: "file",
    details: "Managers get an Excel file with every voter's codes.",
  },
];

interface KeyChannelSettingsProps {
  electionId: string;
  keyChannels: KeyChannel[];
  /** Resolves once `keyChannels` is up to date again, whether or not they could be saved. */
  onSave: (keyChannels: KeyChannel[]) => Promise<unknown>;
}

/** Lets admins choose how an election's managers can give voters their Voter ID and Key. */
export default function KeyChannelSettings({
  electionId,
  keyChannels,
  onSave,
}: KeyChannelSettingsProps) {
  const id = useId();
  // Shown until they are saved, and dropped if they can't be.
  const [unsaved, setUnsaved] = useState<KeyChannel[] | null>(null);
  const current = unsaved ?? keyChannels;

  const handleChange = async (channel: KeyChannel, isOn: boolean) => {
    if (unsaved) return;
    const changed = isOn
      ? [...current, channel]
      : current.filter((other) => other !== channel);
    setUnsaved(changed);
    await onSave(changed);
    setUnsaved(null);
  };

  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 border-t pt-4">
      <h3 id={id} className="font-bold">
        How managers can give voters their Voter ID and Key
      </h3>
      {CHANNELS.map(({ channel, details }) => (
        <div key={channel} className="flex items-start gap-3">
          <Switch
            id={`${id}-${channel}`}
            aria-describedby={`${id}-${channel}-details`}
            checked={current.includes(channel)}
            onCheckedChange={(isOn) => void handleChange(channel, isOn)}
          />
          <div className="flex flex-col gap-1">
            <Label htmlFor={`${id}-${channel}`} className="text-base">
              {KEY_CHANNEL_NAMES[channel]}
            </Label>
            <p
              id={`${id}-${channel}-details`}
              className="text-sm text-muted-foreground"
            >
              {details}
            </p>
          </div>
        </div>
      ))}
      <KeyHistoryDialog
        electionId={electionId}
        trigger={
          <Button variant="outline" className="self-start">
            <History aria-hidden="true" />
            History
          </Button>
        }
      />
    </section>
  );
}
