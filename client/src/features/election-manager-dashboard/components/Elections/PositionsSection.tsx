import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "features/election-manager-dashboard/components/ui/Card";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import {
  countContestants,
  createPositionEditor,
  type OnPositionsChange,
} from "features/election-manager-dashboard/helpers/positionEditor";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { Plus } from "lucide-react";
import { useState } from "react";

import { PositionItem } from "./PositionItem";
import { PositionList } from "./PositionList";

interface PositionsSectionProps {
  positions: string[];
  ballot: Election["ballot"];
  onPositionsChange: OnPositionsChange;
}

export const PositionsSection = ({
  positions,
  ballot,
  onPositionsChange,
}: PositionsSectionProps) => {
  const [newPosition, setNewPosition] = useState("");
  const [problem, setProblem] = useState("");
  const [announcement, setAnnouncement] = useState("");

  const editor = createPositionEditor({
    positions,
    onChange: onPositionsChange,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor.add(newPosition.trim(), setProblem)) return;
    setProblem("");
    setNewPosition("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Positions</CardTitle>
        <CardDescription>
          What people can stand for, in the order voters see it. Voters only see
          positions that have a contestant.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {positions.length > 0 && (
          <PositionList
            positions={positions}
            className="flex flex-col gap-2"
            onMoveTo={(position, index) =>
              setAnnouncement(editor.moveTo(position, index))
            }
          >
            {positions.map((position, index) => (
              <PositionItem
                key={position}
                position={position}
                contestantCount={countContestants(ballot, position)}
                onRename={(name, onProblem) =>
                  editor.rename(position, name, onProblem)
                }
                onDelete={() => editor.remove(position)}
                isFirst={index === 0}
                isLast={index === positions.length - 1}
                onMove={(step) => setAnnouncement(editor.move(position, step))}
              />
            ))}
          </PositionList>
        )}
        <p role="status" className="sr-only">
          {announcement}
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <Label htmlFor="newPosition">New position</Label>
          <div className="flex gap-2">
            <Input
              id="newPosition"
              value={newPosition}
              onChange={(e) => {
                setProblem("");
                setNewPosition(e.target.value);
              }}
              aria-invalid={Boolean(problem)}
            />
            <Button type="submit">
              <Plus aria-hidden="true" />
              Add
            </Button>
          </div>
          <FormError message={problem} />
        </form>
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold">Common positions</h3>
          <div className="flex flex-wrap gap-2">
            {editor.commonPositions.map((name) => (
              <Button
                key={name}
                variant="outline"
                size="sm"
                aria-label={`Add ${name}`}
                onClick={() => editor.add(name, setProblem)}
              >
                <Plus aria-hidden="true" />
                {name}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
