import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { KEY_CHANNEL_NAMES } from "features/election-manager-dashboard/helpers/keyDelivery";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import type {
  KeyChannel,
  KeyVoterList,
} from "features/election-manager-dashboard/types/keyVoter.type";
import { Download, History, Send } from "lucide-react";
import { Link } from "react-router-dom";

import { DownloadKeysDialog } from "./DownloadKeysDialog";
import { KeyHistoryDialog } from "./KeyHistoryDialog";
import { SendKeysDialog } from "./SendKeysDialog";

const ALL_CHANNELS = Object.keys(KEY_CHANNEL_NAMES) as KeyChannel[];

interface KeyActionsProps {
  election: Election;
  list: KeyVoterList;
  onKeysChanged: () => void;
}

/** Gives keys to many voters at once, and says which ways to do so are turned off. */
export const KeyActions = ({
  election,
  list,
  onKeysChanged,
}: KeyActionsProps) => {
  const { voters, keyChannels, smsCredits } = list;
  const turnedOff = ALL_CHANNELS.filter((way) => !keyChannels.includes(way));
  const queuedCount = voters.filter(({ status }) => status === "queued").length;
  const isEmpty = voters.length === 0;
  const dialogProps = { election, list, onKeysChanged };

  return (
    <section aria-label="Voter keys" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <SendKeysDialog
          trigger={
            <Button disabled={isEmpty}>
              <Send aria-hidden="true" />
              Send keys
            </Button>
          }
          {...dialogProps}
        />
        {keyChannels.includes("file") && (
          <DownloadKeysDialog
            trigger={
              <Button variant="outline" disabled={isEmpty}>
                <Download aria-hidden="true" />
                Download keys
              </Button>
            }
            {...dialogProps}
          />
        )}
        <KeyHistoryDialog
          electionId={election.id}
          trigger={
            <Button variant="outline">
              <History aria-hidden="true" />
              History
            </Button>
          }
        />
      </div>
      <p role="status" className="empty:hidden">
        {queuedCount > 0 &&
          `Sending keys. ${queuedCount.toLocaleString()} still to go. You can leave this page.`}
      </p>
      <p className="text-sm text-muted-foreground">
        {keyChannels.includes("sms") &&
          `SMS credits left: ${smsCredits.toLocaleString()}. `}
        {turnedOff.length > 0 && (
          <>
            Turned off for this election:{" "}
            {turnedOff.map((way) => KEY_CHANNEL_NAMES[way]).join(", ")}.{" "}
            <Link to="/help" className="text-primary underline">
              Contact VoteNow to turn this on
            </Link>
          </>
        )}
      </p>
    </section>
  );
};
