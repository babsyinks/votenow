import RichTextField from "components/richText/RichTextField";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import type { ContestantTexts } from "features/election-manager-dashboard/types/election.type";
import { useId } from "react";

const FIELDS = [
  {
    name: "manifesto",
    label: "Manifesto (optional)",
    hint: "What they want to do in the position. Voters can read it on the ballot.",
  },
  {
    name: "profile",
    label: "Profile (optional)",
    hint: "Their education, work and other background. It gets a page of its own.",
  },
] as const;

interface ContestantTextFieldsProps {
  texts: ContestantTexts;
  onChange: (changes: Partial<ContestantTexts>) => void;
}

/** The longer texts about a contestant, which can have headings, colors and so on. */
export const ContestantTextFields = ({
  texts,
  onChange,
}: ContestantTextFieldsProps) => {
  const id = useId();

  return (
    <>
      {FIELDS.map(({ name, label, hint }) => (
        <div key={name} className="flex min-w-0 flex-col gap-2 lg:col-span-2">
          <Label asChild>
            <span id={`${id}${name}-label`}>{label}</span>
          </Label>
          <p className="m-0 text-sm text-muted-foreground">{hint}</p>
          <RichTextField
            id={`${id}${name}`}
            labelledBy={`${id}${name}-label`}
            value={texts[name]}
            onChange={(html) => onChange({ [name]: html })}
          />
        </div>
      ))}
    </>
  );
};
