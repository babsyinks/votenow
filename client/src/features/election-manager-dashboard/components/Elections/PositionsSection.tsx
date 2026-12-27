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
import { createPositionEditor } from "features/election-manager-dashboard/helpers/positionEditor";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PositionItem } from "./PositionItem";

interface PositionsSectionProps {
  positions: string[];
  /** Positions with contestants, which can no longer be renamed or removed. */
  lockedPositions: string[];
  onPositionsChange: (positions: string[]) => void;
}

export const PositionsSection = ({
  positions,
  lockedPositions,
  onPositionsChange,
}: PositionsSectionProps) => {
  const [newPosition, setNewPosition] = useState("");
  const [announcement, setAnnouncement] = useState("");

  const editor = createPositionEditor({
    positions,
    onChange: onPositionsChange,
    onProblem: (message) => toast.error(message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    editor.add(newPosition.trim());
    setNewPosition("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Positions</CardTitle>
        <CardDescription>
          What people can stand for, in the order voters see it. A position is
          saved once it has a contestant.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {positions.length > 0 && (
          <ol aria-label="Positions" className="flex flex-col gap-2">
            {positions.map((position, index) => (
              <PositionItem
                key={position}
                position={position}
                isLocked={lockedPositions.includes(position)}
                onRename={(name) => editor.rename(position, name)}
                onRemove={() => editor.remove(position)}
                isFirst={index === 0}
                isLast={index === positions.length - 1}
                onMove={(step) => setAnnouncement(editor.move(position, step))}
              />
            ))}
          </ol>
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
              onChange={(e) => setNewPosition(e.target.value)}
            />
            <Button type="submit">
              <Plus aria-hidden="true" />
              Add
            </Button>
          </div>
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
                onClick={() => editor.add(name)}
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
