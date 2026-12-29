import { Badge } from "features/election-manager-dashboard/components/ui/Badge";
import { cn } from "features/election-manager-dashboard/lib/utils";
import type { KeyStatus } from "features/election-manager-dashboard/types/keyVoter.type";

const STATUSES: Record<KeyStatus, { label: string; className: string }> = {
  unsent: { label: "No key yet", className: "bg-slate-200 text-slate-800" },
  queued: { label: "Waiting to send", className: "bg-blue-200 text-blue-900" },
  sent: { label: "Key sent", className: "bg-blue-200 text-blue-900" },
  delivered: { label: "Delivered", className: "bg-green-100 text-green-900" },
  failed: { label: "Not delivered", className: "bg-red-100 text-red-900" },
  handedOver: {
    label: "Key given to a manager",
    className: "bg-amber-100 text-amber-900",
  },
};

export const KeyStatusBadge = ({ status }: { status: KeyStatus }) => {
  const { label, className } = STATUSES[status];
  return (
    <Badge
      variant="outline"
      className={cn("shrink-0 border-transparent px-3 py-1", className)}
    >
      {label}
    </Badge>
  );
};
