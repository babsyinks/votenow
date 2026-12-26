import { Vote } from "lucide-react";
import {
  ELECTION_STATUSES,
  type ElectionFilter,
} from "features/election-manager-dashboard/helpers/electionStatuses";

export const EmptyElections = ({ filter }: { filter: ElectionFilter }) => (
  <div className="flex flex-col items-center gap-3 rounded-[28px] border border-dashed border-blue-300 bg-white px-6 py-16 text-center">
    <Vote className="size-10 text-primary" aria-hidden="true" />
    <p className="text-muted-foreground">
      {filter === "all"
        ? "No elections yet. Create one to see its ballot here."
        : ELECTION_STATUSES[filter].emptyMessage}
    </p>
  </div>
);
