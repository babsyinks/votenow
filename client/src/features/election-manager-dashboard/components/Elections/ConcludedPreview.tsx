import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  describeSchedule,
  getVotedFigure,
} from "features/election-manager-dashboard/helpers/describeElection";
import { ChartColumn } from "lucide-react";

import { BallotBox } from "./BallotBox";
import type { ElectionPreviewProps } from "./ElectionPreview";
import {
  ElectionPreviewCard,
  ElectionPreviewTitle,
} from "./ElectionPreviewCard";
import { ElectionStatusBadge } from "./ElectionStatusBadge";

export const ConcludedPreview = ({
  election,
  onOpen,
}: ElectionPreviewProps) => (
  <ElectionPreviewCard
    name={election.name}
    className="bg-navy text-white"
    visual={<BallotBox {...getVotedFigure(election)} />}
  >
    <ElectionStatusBadge status={election.status} />
    <ElectionPreviewTitle>{election.name}</ElectionPreviewTitle>
    <p className="text-[17px] text-blue-100">{describeSchedule(election)}</p>
    <Button
      variant="highlight"
      className="mt-2"
      onClick={() => onOpen(election)}
    >
      <ChartColumn aria-hidden="true" />
      View results
    </Button>
  </ElectionPreviewCard>
);
