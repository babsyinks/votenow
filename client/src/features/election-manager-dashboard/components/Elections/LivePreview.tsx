import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { describeSchedule } from "features/election-manager-dashboard/helpers/describeElection";
import { useVotingLink } from "features/election-manager-dashboard/hooks/useVotingLink";
import { Activity, Share2 } from "lucide-react";

import type { ElectionPreviewProps } from "./ElectionPreview";
import {
  ElectionPreviewCard,
  ElectionPreviewTitle,
} from "./ElectionPreviewCard";
import { ElectionStatusBadge } from "./ElectionStatusBadge";
import { TurnoutRing } from "./TurnoutRing";

export const LivePreview = ({ election, onOpen }: ElectionPreviewProps) => {
  const { name, status, url, votedCount, voterCount } = election;
  const { shareLink } = useVotingLink(`${url}/vote`);

  return (
    <ElectionPreviewCard
      name={name}
      className="bg-gradient-to-br from-blue-700 to-blue-600 text-white"
      visual={<TurnoutRing votedCount={votedCount} voterCount={voterCount} />}
    >
      <ElectionStatusBadge status={status} />
      <ElectionPreviewTitle>{name}</ElectionPreviewTitle>
      <p className="text-[17px] text-blue-50">{describeSchedule(election)}</p>
      <div className="mt-2 flex flex-wrap gap-3">
        <Button variant="highlight" onClick={() => onOpen(election)}>
          <Activity aria-hidden="true" />
          View progress
        </Button>
        {url && (
          <Button variant="outline-on-dark" onClick={shareLink}>
            <Share2 aria-hidden="true" />
            Share voting link
          </Button>
        )}
      </div>
    </ElectionPreviewCard>
  );
};
