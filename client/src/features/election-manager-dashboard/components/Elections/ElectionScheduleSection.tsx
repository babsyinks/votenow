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
import { useElectionSchedule } from "features/election-manager-dashboard/hooks/useElectionSchedule";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { CalendarX2, Save } from "lucide-react";

interface ElectionScheduleSectionProps {
  election: Pick<Election, "id" | "startDate" | "endDate">;
  /** Called after the schedule is saved or cleared. */
  onChange: () => void | Promise<void>;
}

export const ElectionScheduleSection = ({
  election,
  onChange,
}: ElectionScheduleSectionProps) => {
  const schedule = useElectionSchedule(election, onChange);
  const { isScheduled, isSaving, isClearing } = schedule;
  const isBusy = isSaving || isClearing;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void schedule.save();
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
          onChange={schedule.clearError}
          className="flex flex-col gap-6"
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startDate">Voting opens</Label>
              <Input
                id="startDate"
                type="datetime-local"
                value={schedule.startDate}
                onChange={(e) => schedule.setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="endDate">Voting closes</Label>
              <Input
                id="endDate"
                type="datetime-local"
                value={schedule.endDate}
                onChange={(e) => schedule.setEndDate(e.target.value)}
                required
              />
            </div>
          </div>
          <FormError message={schedule.errorMessage} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={isBusy} aria-busy={isSaving}>
              <Save aria-hidden="true" />
              {isSaving ? "Saving..." : "Save schedule"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!isScheduled || isBusy}
              aria-busy={isClearing}
              onClick={() => void schedule.clear()}
            >
              <CalendarX2 aria-hidden="true" />
              {isClearing ? "Clearing..." : "Clear schedule"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
