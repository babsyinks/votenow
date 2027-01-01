import type {
  Election,
  ElectionStatus,
} from "features/election-manager-dashboard/types/election.type";
import type { ComponentType } from "react";

import { ConcludedPreview } from "./ConcludedPreview";
import { LivePreview } from "./LivePreview";
import { UnscheduledPreview } from "./UnscheduledPreview";
import { UpcomingPreview } from "./UpcomingPreview";

export interface ElectionPreviewProps {
  election: Election;
  onOpen: (election: Election) => void;
}

const PREVIEWS: Record<ElectionStatus, ComponentType<ElectionPreviewProps>> = {
  live: LivePreview,
  upcoming: UpcomingPreview,
  "not-scheduled": UnscheduledPreview,
  concluded: ConcludedPreview,
};

/** An election at a glance, with a look of its own for each status. */
export const ElectionPreview = (props: ElectionPreviewProps) => {
  const Preview = PREVIEWS[props.election.status];
  return <Preview {...props} />;
};
