import FormError from "components/ui/FormError";
import { format } from "date-fns";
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
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { Save } from "lucide-react";
import { useState } from "react";

interface ElectionScheduleSectionProps {
  election: Pick<Election, "id" | "startDate" | "endDate">;
  onScheduled: () => void;
}

const toInputValue = (date?: string) =>
  date ? format(new Date(date), "yyyy-MM-dd'T'HH:mm") : "";

export const ElectionScheduleSection = ({
  election,
  onScheduled,
}: ElectionScheduleSectionProps) => {
  const [startDate, setStartDate] = useState(toInputValue(election.startDate));
  const [endDate, setEndDate] = useState(toInputValue(election.endDate));
  const { isSaving, send, errorMessage, showError, clearError } =
    useChangeRequest();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      showError("Please select both start and end dates");
      return;
    }
    if (new Date(startDate) >= new Date(endDate)) {
      showError("End date must be after start date");
      return;
    }

    const saved = await send(
      {
        params: {
          method: "POST",
          url: "/api/v1/timer/set",
          data: {
            electionId: election.id,
            startDate: new Date(startDate).toISOString(),
            endDate: new Date(endDate).toISOString(),
          },
        },
      },
      "Election schedule set successfully!",
    );
    if (saved) onScheduled();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schedule</CardTitle>
        <CardDescription>
          Voting opens and closes by itself at these times.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit}
          onChange={clearError}
          className="flex flex-col gap-6"
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startDate">Voting opens</Label>
              <Input
                id="startDate"
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="endDate">Voting closes</Label>
              <Input
                id="endDate"
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>
          <FormError message={errorMessage} />
          <Button
            type="submit"
            disabled={isSaving}
            aria-busy={isSaving}
            className="self-start"
          >
            <Save aria-hidden="true" />
            {isSaving ? "Saving..." : "Save schedule"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
