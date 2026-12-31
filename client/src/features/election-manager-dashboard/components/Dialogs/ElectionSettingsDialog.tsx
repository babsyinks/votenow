import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "features/election-manager-dashboard/components/ui/Dialog";
import type { ElectionSettings } from "features/election-manager-dashboard/types/election.type";
import { useRef, useState, type ReactNode } from "react";

import { SettingSwitch } from "./SettingSwitch";
import { VoteCountdownField } from "./VoteCountdownField";

interface ElectionSettingsDialogProps {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  electionName: string;
  settings: ElectionSettings;
  /** Resolves once `settings` is up to date again, whether or not the change could be saved. */
  onSave: (changed: Partial<ElectionSettings>) => Promise<unknown>;
  /** Any settings that only some people may change, shown below the others. */
  children?: ReactNode;
}

/** Lets managers and admins control an election. Every change is saved right away. */
export const ElectionSettingsDialog = ({
  trigger,
  electionName,
  settings,
  onSave,
  children,
}: ElectionSettingsDialogProps) => {
  // Shown until they are saved, and dropped if they can't be.
  const [unsaved, setUnsaved] = useState<Partial<ElectionSettings>>({});
  const lastSave = useRef<Promise<unknown>>(Promise.resolve());
  const { showLiveResults, allowVoteCancelling, voteCountdownSeconds } = {
    ...settings,
    ...unsaved,
  };

  /** Saves one change after the other, as leaving the number for a switch makes two at once. */
  const handleChange = async (changed: Partial<ElectionSettings>) => {
    setUnsaved((others) => ({ ...others, ...changed }));
    const save = lastSave.current.then(() => onSave(changed));
    lastSave.current = save;
    await save;
    if (lastSave.current === save) setUnsaved({});
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="dash max-h-[90vh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Settings for {electionName}</DialogTitle>
          <DialogDescription>Changes are saved right away.</DialogDescription>
        </DialogHeader>
        <SettingSwitch
          label="Show live vote results"
          isOn={showLiveResults}
          onChange={(isOn) => void handleChange({ showLiveResults: isOn })}
          explanationLabel="About live vote results"
        >
          <p>
            <strong>On:</strong> voters see the total votes cast for each
            position. Once they vote for a position, they also see each
            contestant&apos;s votes and vote percent for that position.
          </p>
          <p>
            <strong>Off:</strong> total votes cast, votes and vote percent all
            stay hidden until voting closes. The results page then shows the
            final results for each position.
          </p>
        </SettingSwitch>
        <SettingSwitch
          label="Enable vote cancelling"
          isOn={allowVoteCancelling}
          onChange={(isOn) => void handleChange({ allowVoteCancelling: isOn })}
          explanationLabel="About vote cancelling"
        >
          <p>
            <strong>On:</strong> after a voter clicks Vote, the button counts
            down before the vote is submitted. Until the countdown ends, they
            can click the button again to cancel the vote.
          </p>
          <p>
            <strong>Off:</strong> a vote is submitted as soon as the voter
            clicks Vote, and can&apos;t be cancelled.
          </p>
        </SettingSwitch>
        {allowVoteCancelling && (
          <VoteCountdownField
            seconds={voteCountdownSeconds}
            onChange={(seconds) =>
              void handleChange({ voteCountdownSeconds: seconds })
            }
          />
        )}
        {children}
      </DialogContent>
    </Dialog>
  );
};
