import FormError from "components/ui/FormError";
import { InfoTooltip } from "features/election-manager-dashboard/components/ui/InfoTooltip";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import { useId, useState, type SyntheticEvent } from "react";

// The server allows the same numbers: see server/config/voteCountdown.ts
const MIN_SECONDS = 3;
const MAX_SECONDS = 30;
const DEFAULT_SECONDS = 5;

interface VoteCountdownFieldProps {
  seconds: number;
  onChange: (seconds: number) => void;
}

/**
 * Sets how long voters can cancel a vote for. A new number counts once the manager leaves the field
 * or presses Enter. An empty field goes back to the default.
 */
export const VoteCountdownField = ({
  seconds,
  onChange,
}: VoteCountdownFieldProps) => {
  const id = useId();
  // What was typed, until it is saved.
  const [draft, setDraft] = useState<string | null>(null);
  const [isInvalid, setIsInvalid] = useState(false);

  const save = ({ currentTarget }: SyntheticEvent<HTMLInputElement>) => {
    if (!currentTarget.validity.valid) {
      setIsInvalid(true);
      return;
    }
    if (draft === null) return;
    const newSeconds = draft === "" ? DEFAULT_SECONDS : Number(draft);
    setDraft(null);
    if (newSeconds !== seconds) onChange(newSeconds);
  };

  return (
    <div className="flex flex-col gap-2 pb-2">
      <div className="flex items-center gap-3">
        <Label htmlFor={id} className="text-base">
          Countdown to vote submission
        </Label>
        <InfoTooltip label="About the countdown to vote submission">
          <p>
            How many seconds voters have to cancel a vote after they click Vote.
            Once the countdown ends, the vote is submitted and can&apos;t be
            cancelled.
          </p>
          <p>
            Set it from {MIN_SECONDS} to {MAX_SECONDS} seconds. If you leave it
            empty, it is {DEFAULT_SECONDS} seconds.
          </p>
        </InfoTooltip>
      </div>
      <div className="flex items-center gap-3">
        <Input
          id={id}
          type="number"
          className="w-24"
          min={MIN_SECONDS}
          max={MAX_SECONDS}
          step={1}
          placeholder={String(DEFAULT_SECONDS)}
          value={draft ?? seconds}
          aria-describedby={`${id}-unit`}
          aria-invalid={isInvalid}
          onChange={(event) => {
            setIsInvalid(false);
            setDraft(event.target.value);
          }}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === "Enter") save(event);
          }}
        />
        <span id={`${id}-unit`} className="text-sm text-muted-foreground">
          seconds
        </span>
      </div>
      <FormError
        message={
          isInvalid
            ? `Enter a whole number from ${MIN_SECONDS} to ${MAX_SECONDS}`
            : undefined
        }
      />
    </div>
  );
};
