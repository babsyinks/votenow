import { Card } from "features/election-manager-dashboard/components/ui/Card";
import type { ElectionStatus } from "features/election-manager-dashboard/types/election.type";
import { Link2 } from "lucide-react";

import { ElectionVotingLinkActions } from "./ElectionVotingLinkActions";

interface ElectionLinksProps {
  url: string;
  status: ElectionStatus;
}

/** The links to send to voters, while they can still vote, and to anyone following the results. */
export const ElectionLinks = ({ url, status }: ElectionLinksProps) => (
  <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 pl-6 pr-4 text-[15px]">
    <Link2
      className="hidden size-5 shrink-0 text-primary sm:block"
      aria-hidden="true"
    />
    {status !== "concluded" && (
      <ElectionVotingLinkActions url={`${url}/vote`} />
    )}
    <a
      href={`${url}/results`}
      target="_blank"
      rel="noreferrer"
      className="font-bold text-primary underline underline-offset-4"
    >
      Results page
    </a>
  </Card>
);
