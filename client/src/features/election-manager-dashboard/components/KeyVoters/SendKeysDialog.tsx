import { nameVoter } from "features/election-manager-dashboard/helpers/keyDelivery";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import type {
  KeyVoter,
  KeyVoterList,
} from "features/election-manager-dashboard/types/keyVoter.type";
import type { ReactNode } from "react";

import { KeyDialog } from "./KeyDialog";
import { SendKeysForm } from "./SendKeysForm";

export interface KeyDialogContext {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  election: Election;
  list: KeyVoterList;
  /** The voter to give a key to. Without one, the dialog asks who gets a key. */
  voter?: KeyVoter;
  /** Called after voters were given new keys. */
  onKeysChanged: () => void;
}

/** Sends keys by email and SMS. The manager doesn't get to see them. */
export const SendKeysDialog = ({
  trigger,
  election,
  list,
  voter,
  onKeysChanged,
}: KeyDialogContext) => (
  <KeyDialog
    trigger={trigger}
    title={voter ? `Send a new key to ${nameVoter(voter)}` : "Send keys"}
    description="Each voter gets their own Voter ID and Key. Only they can see them."
  >
    {(close) => (
      <SendKeysForm
        electionId={election.id}
        list={list}
        voter={voter}
        onSent={() => {
          close();
          onKeysChanged();
        }}
      />
    )}
  </KeyDialog>
);
