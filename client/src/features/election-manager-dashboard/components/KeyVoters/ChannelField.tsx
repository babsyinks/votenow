import { Checkbox } from "features/election-manager-dashboard/components/ui/Checkbox";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import { KEY_CHANNEL_NAMES } from "features/election-manager-dashboard/helpers/keyDelivery";
import type {
  AppSentChannel,
  KeyVoterList,
} from "features/election-manager-dashboard/types/keyVoter.type";
import { useId } from "react";

const CHANNELS: AppSentChannel[] = ["email", "sms"];

interface ChannelFieldProps {
  list: Pick<KeyVoterList, "keyChannels" | "isSmsAvailable">;
  channels: AppSentChannel[];
  onChannelsChange: (channels: AppSentChannel[]) => void;
  onlyTextWithoutEmail: boolean;
  onOnlyTextWithoutEmailChange: (isOn: boolean) => void;
}

/** Chooses how to send keys, and says why a way can't be chosen. */
export const ChannelField = ({
  list: { keyChannels, isSmsAvailable },
  channels,
  onChannelsChange,
  onlyTextWithoutEmail,
  onOnlyTextWithoutEmailChange,
}: ChannelFieldProps) => {
  const id = useId();

  const getProblem = (channel: AppSentChannel) => {
    if (!keyChannels.includes(channel)) return "turned off for this election";
    if (channel === "sms" && !isSmsAvailable) return "not available yet";
    return null;
  };

  return (
    <fieldset className="m-0 flex flex-col gap-3 p-0">
      <legend className="mb-3 p-0 font-bold">Send by</legend>
      {CHANNELS.map((channel) => {
        const problem = getProblem(channel);
        return (
          <div key={channel} className="flex items-center gap-3">
            <Checkbox
              id={`${id}-${channel}`}
              className="size-5"
              checked={channels.includes(channel)}
              disabled={problem !== null}
              onCheckedChange={(isOn) =>
                onChannelsChange(
                  isOn
                    ? [...channels, channel]
                    : channels.filter((other) => other !== channel),
                )
              }
            />
            <Label htmlFor={`${id}-${channel}`} className="text-base">
              {KEY_CHANNEL_NAMES[channel]}
              {problem && ` (${problem})`}
            </Label>
          </div>
        );
      })}
      {channels.length === CHANNELS.length && (
        <div className="flex items-center gap-3">
          <Checkbox
            id={`${id}-only`}
            className="size-5"
            checked={onlyTextWithoutEmail}
            onCheckedChange={(isOn) =>
              onOnlyTextWithoutEmailChange(isOn === true)
            }
          />
          <Label htmlFor={`${id}-only`} className="text-base leading-normal">
            Save credits: only text voters without an email
          </Label>
        </div>
      )}
    </fieldset>
  );
};
