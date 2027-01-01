import { Badge } from "features/election-manager-dashboard/components/ui/Badge";
import { ELECTION_STATUSES } from "features/election-manager-dashboard/helpers/electionStatuses";
import { cn } from "features/election-manager-dashboard/lib/utils";
import type { ElectionStatus } from "features/election-manager-dashboard/types/election.type";

export const ElectionStatusBadge = ({ status }: { status: ElectionStatus }) => {
  const { label, badgeClassName } = ELECTION_STATUSES[status];
  return (
    <Badge
      variant="outline"
      className={cn("border-transparent px-3 py-1 text-[13px]", badgeClassName)}
    >
      {status === "live" && (
        <span
          className="mr-1.5 size-2 rounded-full bg-green-600"
          aria-hidden="true"
        />
      )}
      {label}
    </Badge>
  );
};
