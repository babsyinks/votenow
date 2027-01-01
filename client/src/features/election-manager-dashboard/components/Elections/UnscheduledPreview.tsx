import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { describeRemainingSetup } from "features/election-manager-dashboard/helpers/getSetupSteps";
import { ArrowRight } from "lucide-react";

import { CalendarPage } from "./CalendarPage";
import type { ElectionPreviewProps } from "./ElectionPreview";
import {
  ElectionPreviewCard,
  ElectionPreviewTitle,
} from "./ElectionPreviewCard";
import { ElectionStatusBadge } from "./ElectionStatusBadge";

/** Drawn in dashed outlines, like a plan that isn't settled yet. */
export const UnscheduledPreview = ({
  election,
  onOpen,
}: ElectionPreviewProps) => (
  <ElectionPreviewCard
    name={election.name}
    className="border-2 border-dashed border-blue-300 bg-white"
    visual={
      <CalendarPage
        heading="Voting day"
        day="?"
        footer="Not chosen yet"
        className="border-2 border-dashed border-blue-300 bg-blue-50 text-blue-900"
        headingClassName="border-b-2 border-dashed border-blue-300"
      />
    }
  >
    <ElectionStatusBadge status={election.status} />
    <ElectionPreviewTitle>{election.name}</ElectionPreviewTitle>
    <p className="text-[17px] text-muted-foreground">
      {describeRemainingSetup(election)}
    </p>
    <Button className="mt-2" onClick={() => onOpen(election)}>
      Continue setup
      <ArrowRight aria-hidden="true" />
    </Button>
  </ElectionPreviewCard>
);
