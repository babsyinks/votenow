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
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { useAxios } from "hooks/useAxios";
import { Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { triggerRequest } = useAxios<{ startDate: string; endDate: string }>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates");
      return;
    }
    if (new Date(startDate) >= new Date(endDate)) {
      toast.error("End date must be after start date");
      return;
    }

    setIsSubmitting(true);
    const response = await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/timer/set",
        data: {
          electionId: election.id,
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
        },
      },
    });
    setIsSubmitting(false);
    if (!response) {
      toast.error("Could not set election schedule");
      return;
    }
    toast.success("Election schedule set successfully!");
    onScheduled();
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
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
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
          <Button type="submit" disabled={isSubmitting} className="self-start">
            <Save aria-hidden="true" />
            {isSubmitting ? "Saving..." : "Save schedule"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
