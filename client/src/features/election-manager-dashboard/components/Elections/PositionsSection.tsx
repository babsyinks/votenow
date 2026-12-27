import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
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
import { COMMON_POSITIONS } from "features/election-manager-dashboard/helpers/commonPositions";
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

  /** Says what is wrong with a position's name, if anything. */
  const isValid = (name: string, otherPositions: string[]) => {
    const isTaken = otherPositions.some(
      (position) => position.toLowerCase() === name.toLowerCase(),
    );
    if (!name) toast.error("Position name cannot be empty");
    else if (isTaken) toast.error("This position already exists");
    return Boolean(name) && !isTaken;
  };

  const addPosition = (name: string) => {
    if (!isValid(name, positions)) return;
    onPositionsChange([...positions, name]);
  };

  const renamePosition = (position: string, name: string) => {
    if (
      !isValid(
        name,
        positions.filter((other) => other !== position),
      )
    ) {
      return false;
    }
    onPositionsChange(
      positions.map((other) => (other === position ? name : other)),
    );
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPosition(newPosition.trim());
    setNewPosition("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Positions</CardTitle>
        <CardDescription>
          What people can stand for. A position is saved once it has a
          contestant.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {positions.length > 0 && (
          <ul className="flex flex-col gap-2">
            {positions.map((position) => (
              <PositionItem
                key={position}
                position={position}
                isLocked={lockedPositions.includes(position)}
                onRename={(name) => renamePosition(position, name)}
                onRemove={() =>
                  onPositionsChange(
                    positions.filter((other) => other !== position),
                  )
                }
              />
            ))}
          </ul>
        )}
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
            {COMMON_POSITIONS.filter((name) => !positions.includes(name)).map(
              (name) => (
                <Button
                  key={name}
                  variant="outline"
                  size="sm"
                  aria-label={`Add ${name}`}
                  onClick={() => addPosition(name)}
                >
                  <Plus aria-hidden="true" />
                  {name}
                </Button>
              ),
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
