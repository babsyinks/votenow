import { Button } from "@/features/election-manager-dashboard/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/features/election-manager-dashboard/components/ui/Card";
import { ArrowLeft, Calendar, Users, BarChart3 } from "lucide-react";
import { useState } from "react";

import { ContestantsSection } from "./ContestantsSection";
import { ElectionScheduleSection } from "./ElectionScheduleSection";
import { ElectionStatsSection } from "./ElectionStatsSection";
import { PositionsSection } from "./PositionsSection";
import { VotersSection } from "./VotersSection";
import { ElectionVotingLinkActions } from "./ElectionVotingLinkActions";

interface Election {
  id: string;
  name: string;
  status: "upcoming" | "ongoing" | "concluded";
  short_link?: string;
  startDate?: string;
  endDate?: string;
}

interface ElectionDetailProps {
  election: Election;
  onBack: () => void;
}

export const ElectionDetail = ({ election, onBack }: ElectionDetailProps) => {
  const isUpcoming = election.status === "upcoming";
  const isOngoing = election.status === "ongoing";
  const isConcluded = election.status === "concluded";
  const electionBaseUrl = election.short_link?.replace(/\/+$/, "");

  // State for managing positions
  const [positions, setPositions] = useState<string[]>([]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{election.name}</h1>
          <p className="text-muted-foreground capitalize">
            {election.status} Election
          </p>
        </div>
      </div>

      {electionBaseUrl && (
        <Card>
          <CardHeader>
            <CardTitle>Election links</CardTitle>
            <CardDescription>
              Share the appropriate link with voters and observers.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Voting Link</p>
              <ElectionVotingLinkActions url={`${electionBaseUrl}/vote`} />
            </div>
            <a
              href={`${electionBaseUrl}/results`}
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              Results link: {electionBaseUrl}/results
            </a>
          </CardContent>
        </Card>
      )}

      {isConcluded && (
        <ElectionStatsSection election={election} showResults={true} />
      )}

      {isOngoing && (
        <ElectionStatsSection election={election} showResults={false} />
      )}

      {isUpcoming && (
        <div className="grid gap-6">
          <ElectionScheduleSection
            electionId={election.id}
            shortLink={election.short_link}
          />
          <PositionsSection
            electionId={election.id}
            positions={positions}
            onPositionsChange={setPositions}
          />
          <ContestantsSection
            electionId={election.id}
            availablePositions={positions}
          />
          <VotersSection electionId={election.id} />
        </div>
      )}
    </div>
  );
};
