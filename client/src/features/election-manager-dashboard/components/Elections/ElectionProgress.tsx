import { formatDistanceToNowStrict } from "date-fns";
import { getVotedFigure } from "features/election-manager-dashboard/helpers/describeElection";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { Clock, Users } from "lucide-react";

import { BallotPreview } from "./BallotPreview";
import { ElectionFigure } from "./ElectionFigure";

/** How an election that is open for voting is going. It doesn't say who is ahead. */
export const ElectionProgress = ({ election }: { election: Election }) => {
  const { name, ballot, endDate } = election;

  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
      <div className="grid gap-6">
        <ElectionFigure icon={Users} {...getVotedFigure(election)} />
        {endDate && (
          <ElectionFigure
            icon={Clock}
            figure={formatDistanceToNowStrict(new Date(endDate))}
            caption="until voting closes"
          />
        )}
      </div>
      <BallotPreview
        electionName={name}
        ballot={ballot}
        className="rounded-[28px]"
      />
    </div>
  );
};
