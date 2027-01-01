import { cn } from "features/election-manager-dashboard/lib/utils";
import type { Election } from "features/election-manager-dashboard/types/election.type";

import { BallotPreviewPosition } from "./BallotPreviewPosition";

interface BallotPreviewProps {
  electionName: string;
  ballot: Election["ballot"];
  className?: string;
}

/** Shows an election's ballot roughly as voters see it. Nothing on it can be pressed. */
export const BallotPreview = ({
  electionName,
  ballot,
  className,
}: BallotPreviewProps) => (
  <section
    aria-label={`Ballot for ${electionName}`}
    className={cn("flex flex-col gap-4 bg-navy p-6 text-white", className)}
  >
    <h3 className="text-lg font-bold">What voters see</h3>
    {ballot.length > 0 ? (
      <div
        // Lets people scroll a long ballot from the keyboard.
        tabIndex={0}
        role="group"
        aria-label="Positions and contestants"
        className="flex h-80 flex-col gap-6 overflow-y-auto rounded-3xl bg-slate-50 p-4 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {ballot.map((position, index) => (
          <BallotPreviewPosition
            key={position.position}
            {...position}
            place={`${index + 1} of ${ballot.length}`}
          />
        ))}
      </div>
    ) : (
      <p className="flex h-80 items-center justify-center rounded-3xl border-2 border-dashed border-white/40 p-6 text-center">
        No contestants yet. They appear here as you add them.
      </p>
    )}
  </section>
);
