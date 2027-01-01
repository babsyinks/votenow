import { InfoTooltip } from "features/election-manager-dashboard/components/ui/InfoTooltip";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import { Switch } from "features/election-manager-dashboard/components/ui/Switch";
import { useId, type ReactNode } from "react";

interface SettingSwitchProps {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  /** Names the button with the explanation for screen readers. */
  explanationLabel: string;
  /** Explains what on and off do. */
  children: ReactNode;
}

/** A setting that is on or off, with a tooltip that explains it. */
export const SettingSwitch = ({
  label,
  isOn,
  onChange,
  explanationLabel,
  children,
}: SettingSwitchProps) => {
  const id = useId();

  return (
    <div className="flex items-center gap-3 py-2">
      <Switch id={id} checked={isOn} onCheckedChange={onChange} />
      <Label htmlFor={id} className="text-base">
        {label}
      </Label>
      <InfoTooltip label={explanationLabel}>{children}</InfoTooltip>
    </div>
  );
};
