import { Label } from "features/election-manager-dashboard/components/ui/Label";
import {
  RadioGroup,
  RadioGroupItem,
} from "features/election-manager-dashboard/components/ui/RadioGroup";
import { getGroup } from "features/election-manager-dashboard/helpers/keyDelivery";
import type {
  KeyGroup,
  KeyVoter,
} from "features/election-manager-dashboard/types/keyVoter.type";
import { useId } from "react";

const GROUPS: { value: KeyGroup; label: string }[] = [
  { value: "unsent", label: "Voters without a key" },
  { value: "failed", label: "Voters whose message was not delivered" },
  { value: "all", label: "Everyone" },
];

/** Picks the first group that has anyone in it. */
export const getFirstGroup = (voters: KeyVoter[]): KeyGroup =>
  GROUPS.find(({ value }) => getGroup(voters, value).length > 0)?.value ??
  "all";

interface VoterGroupFieldProps {
  voters: KeyVoter[];
  group: KeyGroup;
  onChange: (group: KeyGroup) => void;
}

/** Chooses which voters to make keys for. */
export const VoterGroupField = ({
  voters,
  group,
  onChange,
}: VoterGroupFieldProps) => {
  const id = useId();

  return (
    <RadioGroup
      aria-label="Who gets a new key"
      value={group}
      onValueChange={(value) => onChange(value as KeyGroup)}
      className="gap-3"
    >
      {GROUPS.map(({ value, label }) => {
        const count = getGroup(voters, value).length;
        return (
          <div key={value} className="flex items-center gap-3">
            <RadioGroupItem
              id={`${id}-${value}`}
              value={value}
              disabled={count === 0}
            />
            <Label htmlFor={`${id}-${value}`} className="text-base">
              {label} ({count.toLocaleString()})
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
};
