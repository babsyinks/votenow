import { Card } from "features/election-manager-dashboard/components/ui/Card";
import { Progress } from "features/election-manager-dashboard/components/ui/Progress";
import type {
  SetupStep,
  SetupStepKey,
} from "features/election-manager-dashboard/helpers/getSetupSteps";
import { cn } from "features/election-manager-dashboard/lib/utils";
import { Check } from "lucide-react";

interface SetupChecklistProps {
  steps: SetupStep[];
  currentKey: SetupStepKey;
  onSelectStep: (key: SetupStepKey) => void;
}

const getMarkerClassName = (isDone: boolean, isCurrent: boolean) => {
  if (isDone) return "bg-green-800 text-white";
  if (isCurrent) return "bg-primary text-white";
  return "border-2 border-slate-400 text-muted-foreground";
};

export const SetupChecklist = ({
  steps,
  currentKey,
  onSelectStep,
}: SetupChecklistProps) => {
  const doneCount = steps.filter(({ isDone }) => isDone).length;
  const summary = `${doneCount} of ${steps.length} steps done`;

  return (
    <Card className="p-3">
      <div className="flex flex-col gap-2.5 px-3 pb-4 pt-3">
        <strong>{summary}</strong>
        <Progress
          value={(doneCount / steps.length) * 100}
          aria-label={summary}
          className="h-2 bg-blue-100 [&>div]:bg-amber-400"
        />
      </div>
      <nav aria-label="Setup steps">
        <ol>
          {steps.map(({ key, title, details, isDone }, index) => (
            <li key={key}>
              <button
                type="button"
                aria-current={key === currentKey ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary",
                  key === currentKey
                    ? "bg-blue-100"
                    : "bg-transparent hover:bg-blue-50",
                )}
                onClick={() => onSelectStep(key)}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                    getMarkerClassName(isDone, key === currentKey),
                  )}
                >
                  {isDone ? (
                    <Check className="size-4" aria-label="Done" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="flex min-w-0 flex-col">
                  <strong className="text-[15px]">{title}</strong>
                  <span className="text-sm text-muted-foreground">
                    {details}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </Card>
  );
};
