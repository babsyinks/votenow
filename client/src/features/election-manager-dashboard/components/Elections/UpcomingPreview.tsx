import { format } from "date-fns";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { getCountdown } from "features/election-manager-dashboard/helpers/describeElection";
import { describeRemainingSetup } from "features/election-manager-dashboard/helpers/getSetupSteps";
import { ArrowRight } from "lucide-react";

import { CalendarPage } from "./CalendarPage";
import type { ElectionPreviewProps } from "./ElectionPreview";
import {
  ElectionPreviewCard,
  ElectionPreviewTitle,
} from "./ElectionPreviewCard";

export const UpcomingPreview = ({ election, onOpen }: ElectionPreviewProps) => {
  const { name, startDate = "" } = election;
  const opensOn = new Date(startDate);
  const { figure, unit } = getCountdown(startDate);

  return (
    <ElectionPreviewCard
      name={name}
      className="bg-amber-400 text-navy"
      visual={
        <CalendarPage
          heading={format(opensOn, "MMMM")}
          day={format(opensOn, "d")}
          footer={format(opensOn, "EEEE, h:mm aaa")}
          className="bg-white shadow-[0_12px_28px_rgba(120,53,15,0.22)]"
          headingClassName="bg-navy text-white"
        />
      }
    >
      <p className="flex flex-col gap-3">
        <span className="font-bold">Opens in</span>{" "}
        <span className="flex items-baseline gap-2.5">
          <span className="text-7xl font-bold leading-[0.95] tracking-tighter md:text-[84px]">
            {figure}
          </span>{" "}
          <span className="text-2xl font-bold">{unit}</span>
        </span>
      </p>
      <ElectionPreviewTitle className="text-[22px] tracking-normal md:text-[22px] lg:text-[22px]">
        {name}
      </ElectionPreviewTitle>
      <p>{describeRemainingSetup(election)}</p>
      <Button
        className="bg-navy hover:bg-navy/90"
        onClick={() => onOpen(election)}
      >
        Continue setup
        <ArrowRight aria-hidden="true" />
      </Button>
    </ElectionPreviewCard>
  );
};
