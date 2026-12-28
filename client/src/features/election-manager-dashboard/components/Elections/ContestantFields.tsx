import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "features/election-manager-dashboard/components/ui/Select";
import { Textarea } from "features/election-manager-dashboard/components/ui/Textarea";
import type { StandingContestant } from "features/election-manager-dashboard/types/election.type";
import { useId } from "react";

import { ContestantAvatar } from "./ContestantAvatar";

interface ContestantFieldsProps {
  positions: string[];
  position: string;
  onPositionChange: (position: string) => void;
  /** The contestant whose details to start from. */
  contestant?: StandingContestant;
}

export const ContestantFields = ({
  positions,
  position,
  onPositionChange,
  contestant,
}: ContestantFieldsProps) => {
  // The form for adding and the one for editing can be on the page together.
  const id = useId();

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}firstName`}>First name</Label>
        <Input
          id={`${id}firstName`}
          name="firstName"
          defaultValue={contestant?.firstname}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}surname`}>Surname</Label>
        <Input
          id={`${id}surname`}
          name="surname"
          defaultValue={contestant?.surname}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}position`}>Position</Label>
        <Select value={position} onValueChange={onPositionChange}>
          <SelectTrigger id={`${id}position`}>
            <SelectValue placeholder="Select a position" />
          </SelectTrigger>
          <SelectContent>
            {positions.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}picture`}>
          {contestant ? "New picture (optional)" : "Picture (optional)"}
        </Label>
        <div className="flex items-center gap-3">
          {contestant && <ContestantAvatar contestant={contestant} />}
          <Input
            id={`${id}picture`}
            name="picture"
            type="file"
            accept="image/*"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2 lg:col-span-2">
        <Label htmlFor={`${id}manifesto`}>Manifesto (optional)</Label>
        <Textarea
          id={`${id}manifesto`}
          name="manifesto"
          rows={4}
          defaultValue={contestant?.manifesto}
        />
      </div>
    </>
  );
};
