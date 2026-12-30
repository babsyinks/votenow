import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "features/election-manager-dashboard/components/ui/Dialog";
import { InfoTooltip } from "features/election-manager-dashboard/components/ui/InfoTooltip";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import { Switch } from "features/election-manager-dashboard/components/ui/Switch";
import type { ElectionSettings } from "features/election-manager-dashboard/types/election.type";
import { useId, useState, type ReactNode } from "react";

interface ElectionSettingsDialogProps {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  electionName: string;
  settings: ElectionSettings;
  /** Resolves once `settings` is up to date again, whether or not they could be saved. */
  onSave: (settings: ElectionSettings) => Promise<unknown>;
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
  const [unsaved, setUnsaved] = useState<ElectionSettings | null>(null);
  const { showLiveResults } = unsaved ?? settings;
  const switchId = useId();

  const handleChange = async (changed: ElectionSettings) => {
    if (unsaved) return;
    setUnsaved(changed);
    await onSave(changed);
    setUnsaved(null);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="dash max-h-[90vh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Settings for {electionName}</DialogTitle>
          <DialogDescription>Changes are saved right away.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 py-2">
          <Switch
            id={switchId}
            checked={showLiveResults}
            onCheckedChange={(isOn) =>
              void handleChange({ showLiveResults: isOn })
            }
          />
          <Label htmlFor={switchId} className="text-base">
            Show live vote results
          </Label>
          <InfoTooltip label="About live vote results">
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
          </InfoTooltip>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
};
