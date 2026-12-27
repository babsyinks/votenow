import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  getSetupSteps,
  type SetupStepKey,
} from "features/election-manager-dashboard/helpers/getSetupSteps";
import { useListedPositions } from "features/election-manager-dashboard/hooks/useListedPositions";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

import { ContestantsSection } from "./ContestantsSection";
import { ElectionScheduleSection } from "./ElectionScheduleSection";
import { PositionsSection } from "./PositionsSection";
import { SetupChecklist } from "./SetupChecklist";
import { VotersSection } from "./VotersSection";

interface ElectionSetupProps {
  election: Election;
  onChange: () => void;
}

/** Walks a manager through an election's setup, one step at a time. */
export const ElectionSetup = ({ election, onChange }: ElectionSetupProps) => {
  const { id, ballot } = election;
  const savedPositions = ballot.map(({ position }) => position);
  // Positions are saved with their contestants, so this also holds those without any yet.
  const { listed, list } = useListedPositions(onChange);
  const positions = [...new Set([...(listed[id] ?? []), ...savedPositions])];
  const steps = getSetupSteps(election, positions);
  const [currentKey, setCurrentKey] = useState<SetupStepKey>(
    () => (steps.find(({ isDone }) => !isDone) ?? steps[0]).key,
  );
  const nextStep = steps[steps.findIndex(({ key }) => key === currentKey) + 1];

  return (
    <div className="grid items-start gap-6 md:grid-cols-[240px_minmax(0,1fr)]">
      <SetupChecklist
        steps={steps}
        currentKey={currentKey}
        onSelectStep={setCurrentKey}
      />
      <div className="flex min-w-0 flex-col gap-6">
        {currentKey === "schedule" && (
          <ElectionScheduleSection election={election} onScheduled={onChange} />
        )}
        {currentKey === "positions" && (
          <PositionsSection
            positions={positions}
            lockedPositions={savedPositions}
            onPositionsChange={(changed) => void list(id, changed)}
          />
        )}
        {currentKey === "contestants" && (
          <ContestantsSection
            electionId={id}
            positions={positions}
            ballot={ballot}
            onContestantAdded={onChange}
            onAddPositions={() => setCurrentKey("positions")}
          />
        )}
        {currentKey === "voters" && (
          <VotersSection electionId={id} onVotersChanged={onChange} />
        )}
        {nextStep && (
          <Button
            className="self-end"
            onClick={() => setCurrentKey(nextStep.key)}
          >
            Next: {nextStep.title.toLowerCase()}
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
};
