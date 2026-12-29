import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { describeSchedule } from "features/election-manager-dashboard/helpers/describeElection";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";

import { ElectionActions } from "./ElectionActions";
import { ElectionLinks } from "./ElectionLinks";
import { ElectionProgress } from "./ElectionProgress";
import { ElectionResults } from "./ElectionResults";
import { ElectionSetup } from "./ElectionSetup";
import { ElectionStatusBadge } from "./ElectionStatusBadge";
import { VotersSection } from "./VotersSection";

interface ElectionDetailProps {
  election: Election;
  /** Called after something about the election is saved. */
  onChange: () => void | Promise<void>;
  /** Leaves the election, also once it is deleted. */
  onBack: () => void;
}

export const ElectionDetail = ({
  election,
  onChange,
  onBack,
}: ElectionDetailProps) => {
  const { name, status, url } = election;
  const hasVoterList =
    election.signInMethod === "voter_key" || Boolean(election.voterCount);
  const headerRef = useRef<HTMLElement>(null);

  // Brings the top of the page into view, and tells screen readers it changed.
  useEffect(() => {
    headerRef.current?.focus();
  }, []);

  return (
    <div className="flex animate-fade-in flex-col gap-6">
      <header
        ref={headerRef}
        tabIndex={-1}
        aria-label={name}
        className="flex flex-col items-start gap-1 focus:outline-none"
      >
        <Button variant="link" className="px-0" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          All elections
        </Button>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="min-w-0 break-words text-3xl font-bold tracking-tight">
            {name}
          </h1>
          <ElectionStatusBadge status={status} />
          <ElectionActions
            election={election}
            onChange={onChange}
            onDeleted={onBack}
          />
        </div>
        <p className="text-muted-foreground">{describeSchedule(election)}</p>
      </header>

      {url && <ElectionLinks url={url} status={status} />}
      {status === "live" && <ElectionProgress election={election} />}
      {status === "live" && hasVoterList && (
        <VotersSection election={election} onChange={onChange} />
      )}
      {status === "concluded" && <ElectionResults election={election} />}
      {(status === "upcoming" || status === "not-scheduled") && (
        <ElectionSetup election={election} onChange={onChange} />
      )}
    </div>
  );
};
