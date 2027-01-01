import { Label } from "features/election-manager-dashboard/components/ui/Label";
import {
  RadioGroup,
  RadioGroupItem,
} from "features/election-manager-dashboard/components/ui/RadioGroup";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import type { SignInMethod } from "features/election-manager-dashboard/types/election.type";
import { useId, useState } from "react";

const METHODS: { value: SignInMethod; title: string; details: string }[] = [
  {
    value: "email",
    title: "Email account",
    details: "Voters sign in, or sign up first, with their email address.",
  },
  {
    value: "voter_key",
    title: "Voter ID and Key",
    details:
      "Voters open a personal link or type two codes, which they get by SMS or email. They need " +
      "no account.",
  },
];

interface SignInMethodFieldProps {
  electionId: string;
  signInMethod: SignInMethod;
  /** Resolves once `signInMethod` is up to date again. */
  onChange: () => void | Promise<void>;
}

/** Chooses how voters prove who they are. It is saved right away. */
export const SignInMethodField = ({
  electionId,
  signInMethod,
  onChange,
}: SignInMethodFieldProps) => {
  const id = useId();
  const { send } = useChangeRequest("How voters sign in was not changed");
  // Shown until it is saved, and dropped if it can't be.
  const [unsaved, setUnsaved] = useState<SignInMethod | null>(null);

  const handleChange = async (method: SignInMethod) => {
    setUnsaved(method);
    const saved = await send({
      params: {
        method: "PATCH",
        url: "/api/v1/election/sign-in-method",
        data: { electionId, signInMethod: method },
      },
    });
    if (saved) await onChange();
    setUnsaved(null);
  };

  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h3 id={id} className="font-bold">
        How voters sign in
      </h3>
      <RadioGroup
        aria-labelledby={id}
        value={unsaved ?? signInMethod}
        disabled={unsaved !== null}
        onValueChange={(method) => void handleChange(method as SignInMethod)}
        className="gap-3 sm:grid-cols-2"
      >
        {METHODS.map(({ value, title, details }) => (
          <Label
            key={value}
            htmlFor={`${id}-${value}`}
            className="flex cursor-pointer gap-3 rounded-2xl border-2 p-4 leading-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-blue-50"
          >
            <RadioGroupItem
              id={`${id}-${value}`}
              value={value}
              aria-label={title}
              aria-describedby={`${id}-${value}-details`}
              className="mt-1 shrink-0"
            />
            <span className="flex flex-col gap-1">
              <span className="text-base font-bold">{title}</span>
              <span
                id={`${id}-${value}-details`}
                className="font-normal text-muted-foreground"
              >
                {details}
              </span>
            </span>
          </Label>
        ))}
      </RadioGroup>
    </section>
  );
};
