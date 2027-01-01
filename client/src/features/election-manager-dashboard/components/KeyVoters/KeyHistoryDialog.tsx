import type { ReactNode } from "react";

import { KeyDialog } from "./KeyDialog";
import { KeyHistory } from "./KeyHistory";

interface KeyHistoryDialogProps {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  electionId: string;
}

/** Shows who changed an election's voter list and keys. Managers and admins can both see it. */
export const KeyHistoryDialog = ({
  trigger,
  electionId,
}: KeyHistoryDialogProps) => (
  <KeyDialog
    trigger={trigger}
    title="History"
    description="What managers and admins did to this election's voters and keys."
  >
    {() => <KeyHistory electionId={electionId} />}
  </KeyDialog>
);
