import { Users, BarChart3, Calendar, Clock, TrendingUp } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/features/election-manager-dashboard/components/ui/Card";
import { useEffect, useState } from "react";
import { useAxios } from "hooks/useAxios";

interface Election {
  id: string;
  name: string;
  status: "upcoming" | "ongoing" | "concluded";
  startDate?: string;
  endDate?: string;
}

interface ElectionStatsSectionProps {
  election: Election;
  showResults: boolean;
}

export const ElectionStatsSection = ({
  election,
  showResults,
}: ElectionStatsSectionProps) => {
  const [stats, setStats] = useState({
    totalVoters: 0,
    votedCount: 0,
    startDate: election.startDate || "",
    endDate: election.endDate || "",
    results: [] as Array<{
      candidate: string;
      position: string;
      votes: number;
    }>,
  });
  const { triggerRequest } = useAxios<{
    electionData: Array<{
      position?: string;
      firstname?: string;
      surname?: string;
      votes?: string[];
    }>;
  }>();

  useEffect(() => {
    const fetchStats = async () => {
      const response = await triggerRequest({
        params: {
          method: "GET",
          url: `/api/v1/election/details?electionId=${encodeURIComponent(election.id)}`,
        },
      });
      if (!response) return;

      const electionData = Array.isArray(response.electionData)
        ? response.electionData
        : [];
      const results = showResults
        ? electionData
            .map((item) => ({
              candidate: [item.firstname, item.surname]
                .filter(Boolean)
                .join(" "),
              position: item.position || "",
              votes: Array.isArray(item.votes) ? item.votes.length : 0,
            }))
            .filter((item) => item.candidate)
        : [];
      const voterIds = new Set(
        electionData.flatMap((item) =>
          Array.isArray(item.votes) ? item.votes : [],
        ),
      );
      setStats((current) => ({
        ...current,
        votedCount: voterIds.size,
        results,
      }));
    };
    fetchStats();
  }, [election.id, showResults]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" />
              Total Voters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              {stats.totalVoters}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Votes Cast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              {stats.votedCount}
            </p>
            <p className="text-sm text-muted-foreground mt-1 mb-0">
              {((stats.votedCount / stats.totalVoters) * 100).toFixed(1)}%
              turnout
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Election Period
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-semibold">
              {new Date(stats.startDate).toLocaleDateString()}
            </p>
            <p className="text-xs text-muted-foreground">to</p>
            <p className="text-sm font-semibold">
              {new Date(stats.endDate).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {showResults && stats.results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Election Results
            </CardTitle>
            <CardDescription>Final vote counts by candidate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.results.map((result, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{result.candidate}</p>
                      <p className="text-sm text-muted-foreground">
                        {result.position}
                      </p>
                    </div>
                    <p className="text-2xl font-bold text-primary">
                      {result.votes}
                    </p>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-primary to-primary/80 h-2 rounded-full transition-all"
                      style={{
                        width: `${(result.votes / stats.votedCount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
