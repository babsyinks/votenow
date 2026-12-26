import { useState } from "react";
import { Calendar, Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/features/election-manager-dashboard/components/ui/Card";
import { Button } from "@/features/election-manager-dashboard/components/ui/Button";
import { Input } from "@/features/election-manager-dashboard/components/ui/Input";
import { Label } from "@/features/election-manager-dashboard/components/ui/Label";
import { toast } from "sonner";
import { useAxios } from "hooks/useAxios";

import { ElectionVotingLinkActions } from "./ElectionVotingLinkActions";

interface ElectionScheduleSectionProps {
  electionId: string;
  shortLink?: string;
}

export const ElectionScheduleSection = ({
  electionId,
  shortLink,
}: ElectionScheduleSectionProps) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [schedule, setSchedule] = useState<{
    startDate: string;
    endDate: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { triggerRequest } = useAxios<{ startDate: string; endDate: string }>();
  const votingLink = shortLink
    ? `${shortLink.replace(/\/+$/, "")}/vote`
    : undefined;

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
          electionId,
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
        },
      },
    });
    if (response) {
      setSchedule({ startDate, endDate });
      toast.success("Election schedule set successfully!");
    } else {
      toast.error("Could not set election schedule");
    }
    setIsSubmitting(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Set Election Schedule
        </CardTitle>
        <CardDescription>
          Define when your election will start and end
        </CardDescription>
      </CardHeader>
      <CardContent>
        {schedule ? (
          <div className="p-4 rounded-lg bg-accent/50 border border-border">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Start Date</p>
                <p className="font-semibold">
                  {new Date(schedule.startDate).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">End Date</p>
                <p className="font-semibold">
                  {new Date(schedule.endDate).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-sm text-muted-foreground mb-2">Voting Link</p>
              {votingLink ? (
                <ElectionVotingLinkActions url={votingLink} />
              ) : (
                <p role="alert" className="text-sm text-destructive">
                  The voting link is unavailable for this election.
                </p>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date & Time *</Label>
                <Input
                  id="startDate"
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date & Time *</Label>
                <Input
                  id="endDate"
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-primary to-primary/80"
            >
              <Plus className="w-4 h-4 mr-2" />
              {isSubmitting ? "Setting Schedule..." : "Set Schedule"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
};
