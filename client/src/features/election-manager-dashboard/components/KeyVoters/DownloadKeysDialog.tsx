import { nameVoter } from "features/election-manager-dashboard/helpers/keyDelivery";

import { DownloadKeysForm } from "./DownloadKeysForm";
import { KeyDialog } from "./KeyDialog";
import type { KeyDialogContext } from "./SendKeysDialog";

/** Makes keys and saves them in an Excel file, for managers who pass them on in their own way. */
export const DownloadKeysDialog = ({
  trigger,
  election,
  list,
  voter,
  onKeysChanged,
}: KeyDialogContext) => (
  <KeyDialog
    trigger={trigger}
    title={
      voter ? `Download a new key for ${nameVoter(voter)}` : "Download keys"
    }
    description="Anyone who has this file can vote as the people in it. Keep it private, and delete it once the keys are given out."
  >
    {(close) => (
      <DownloadKeysForm
        election={election}
        voters={list.voters}
        voter={voter}
        onDownloaded={() => {
          close();
          onKeysChanged();
        }}
      />
    )}
  </KeyDialog>
);
