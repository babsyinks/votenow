import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "features/election-manager-dashboard/components/ui/Card";
import { countContestants } from "features/election-manager-dashboard/helpers/positionEditor";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { Clock, Plus, UserPlus } from "lucide-react";
import { useState } from "react";

import { ContestantForm } from "./ContestantForm";
import { ContestantsTable } from "./ContestantsTable";

interface ContestantsSectionProps {
  electionId: string;
  positions: string[];
  ballot: Election["ballot"];
  /** Called after a contestant is added, edited or deleted. */
  onChange: () => void;
  onAddPositions: () => void;
}

export const ContestantsSection = ({
  electionId,
  positions,
  ballot,
  onChange,
  onAddPositions,
}: ContestantsSectionProps) => {
  const [isFormOpen, setIsFormOpen] = useState(ballot.length === 0);
  const emptyPositions = positions.filter(
    (position) => countContestants(ballot, position) === 0,
  );

  if (positions.length === 0) {
    return (
      <Card className="flex flex-col items-start gap-4 p-6">
        <h2 className="text-2xl font-bold">Contestants</h2>
        <p className="text-muted-foreground">
          Add the positions people can stand for first.
        </p>
        <Button onClick={onAddPositions}>
          <Plus aria-hidden="true" />
          Add positions
        </Button>
      </Card>
    );
  }
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <CardTitle>Contestants</CardTitle>
        {!isFormOpen && (
          <Button variant="outline" onClick={() => setIsFormOpen(true)}>
            <UserPlus aria-hidden="true" />
            Add contestant
          </Button>
        )}
      </CardHeader>
      {isFormOpen && (
        <CardContent>
          <ContestantForm
            electionId={electionId}
            positions={positions}
            onSaved={onChange}
            onClose={() => setIsFormOpen(false)}
          />
        </CardContent>
      )}
      {ballot.length > 0 && (
        <ContestantsTable
          electionId={electionId}
          positions={positions}
          ballot={ballot}
          onChange={onChange}
        />
      )}
      {emptyPositions.length > 0 && (
        <p className="flex items-start gap-2.5 border-t bg-amber-50 px-6 py-4 text-[15px] text-amber-900">
          <Clock className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
          No contestants yet for: {emptyPositions.join(", ")}
        </p>
      )}
    </Card>
  );
};
