import FigureList from "./FigureList";
import { describeDeviation, formatFigure } from "../../helpers/describeSpread";
import { describeMoment } from "../../helpers/describeTime";
import { getSpread } from "../../helpers/getSpread";
import {
  getListUnit,
  getOpenHours,
  getSlots,
  type SlotUnit,
} from "../../helpers/timeSlots";
import type { VotingRecord } from "../../types/votingRecord.type";

const UNIT_NAMES: Partial<Record<SlotUnit, string>> = {
  quarter: "15 minutes",
  hour: "hour",
  day: "day",
};

/** How voting progressed: when it started and ended, and how many people voted on average. */
export default function VotingPace({ voting }: { voting: VotingRecord }) {
  const { firstVoteAt, halfVotedAt, lastVoteAt } = voting;
  if (!firstVoteAt || !halfVotedAt || !lastVoteAt) return null;

  const unit = getOpenHours(voting) > 48 ? "day" : getListUnit(voting);
  const pace = getSpread(getSlots(voting, unit).map(({ voters }) => voters));

  return (
    <FigureList
      figures={[
        { label: "First vote", value: describeMoment(firstVoteAt) },
        {
          label: "Half of the voters had started by",
          value: describeMoment(halfVotedAt),
        },
        { label: "Last vote", value: describeMoment(lastVoteAt) },
        {
          label: `Average voters per ${UNIT_NAMES[unit]}`,
          value: formatFigure(pace.mean),
          note: describeDeviation(pace),
        },
      ]}
    />
  );
}
