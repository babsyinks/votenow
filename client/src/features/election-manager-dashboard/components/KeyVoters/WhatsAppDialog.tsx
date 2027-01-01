import { nameVoter } from "features/election-manager-dashboard/helpers/keyDelivery";
import type { KeyVoter } from "features/election-manager-dashboard/types/keyVoter.type";

import { KeyDialog } from "./KeyDialog";
import type { KeyDialogContext } from "./SendKeysDialog";
import { WhatsAppMessage } from "./WhatsAppMessage";

interface WhatsAppDialogProps extends KeyDialogContext {
  voter: KeyVoter;
}

/** Makes a voter a key and opens WhatsApp with a message for them, which the manager sends. */
export const WhatsAppDialog = ({
  trigger,
  election,
  voter,
  onKeysChanged,
}: WhatsAppDialogProps) => (
  <KeyDialog
    trigger={trigger}
    title={`Give ${nameVoter(voter)} a new key on WhatsApp`}
    description="You send the message yourself, so you see their codes. Don't share them with anyone else."
  >
    {(close) => (
      <WhatsAppMessage
        electionId={election.id}
        voter={voter}
        onKeyMade={onKeysChanged}
        onOpened={close}
      />
    )}
  </KeyDialog>
);
