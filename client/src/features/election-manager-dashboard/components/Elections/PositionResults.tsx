import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "features/election-manager-dashboard/components/ui/Card";
import { Progress } from "features/election-manager-dashboard/components/ui/Progress";
import type { PositionResult } from "features/election-manager-dashboard/types/electionResult.type";

import { ContestantAvatar } from "./ContestantAvatar";

/** A position's contestants, from the most votes to the fewest. */
export const PositionResults = ({ result }: { result: PositionResult }) => {
  const { position, positionVotes, contestants } = result;
  const total = positionVotes.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{position}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-5">
          {[...contestants]
            .sort((a, b) => b.votes.length - a.votes.length)
            .map((contestant) => {
              const name = `${contestant.firstname} ${contestant.surname}`;
              const votes = contestant.votes.length;
              const percentage = total ? Math.round((votes / total) * 100) : 0;
              return (
                <li
                  key={contestant.contestant_id}
                  className="flex items-center gap-4"
                >
                  <ContestantAvatar
                    contestant={contestant}
                    className="size-11"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <p className="flex flex-wrap justify-between gap-x-3">
                      <strong className="capitalize">{name}</strong>
                      <span>
                        {votes} {votes === 1 ? "vote" : "votes"} ({percentage}%)
                      </span>
                    </p>
                    <Progress
                      value={percentage}
                      aria-label={`${name}'s share of the votes`}
                      className="h-2.5 bg-blue-100"
                    />
                  </div>
                </li>
              );
            })}
        </ul>
      </CardContent>
    </Card>
  );
};
