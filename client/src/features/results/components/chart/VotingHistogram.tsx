import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartNote, { type ChartRow } from "./ChartNote";
import ChartPanel from "./ChartPanel";
import { BAR_COLOR, GRID_COLOR, TICK } from "./chartStyle";
import { capitalize } from "../../helpers/capitalize";
import { describeCount } from "../../helpers/describeCount";
import { formatFigure } from "../../helpers/describeSpread";
import { describeSlot, describeStart } from "../../helpers/describeTime";
import { getSpread } from "../../helpers/getSpread";
import { getChartUnit, getSlots, type SlotUnit } from "../../helpers/timeSlots";
import type { VotingRecord } from "../../types/votingRecord.type";

const UNIT_NAMES: Record<SlotUnit, string> = {
  quarter: "15 minutes",
  hour: "hour",
  sixHours: "6 hours",
  day: "day",
};

/** A histogram of when votes came in, from when voting opened until it closed. */
export default function VotingHistogram({ voting }: { voting: VotingRecord }) {
  const unit = getChartUnit(voting);
  const slots = getSlots(voting, unit);
  const average = getSpread(slots.map(({ votes }) => votes)).mean;
  const rows = slots.map((slot): ChartRow => ({
    name: slot.start.toISOString(),
    votes: slot.votes,
    note: {
      figure: describeCount(slot.votes, "vote"),
      about: describeSlot(slot, unit),
    },
  }));

  return (
    <ChartPanel
      title={`Votes Per ${capitalize(UNIT_NAMES[unit])}`}
      description={
        "Histogram of when votes came in. The time below a bar is when it starts. " +
        `The line is the average, ${formatFigure(average)}.`
      }
    >
      <ResponsiveContainer width="100%" height={380}>
        <BarChart data={rows} barCategoryGap={1} accessibilityLayer>
          <CartesianGrid vertical={false} stroke={GRID_COLOR} />
          <XAxis
            dataKey="name"
            tickFormatter={(start: string) => describeStart(new Date(start))}
            tick={TICK}
            tickLine={false}
            axisLine={{ stroke: GRID_COLOR }}
            minTickGap={16}
          />
          <YAxis
            allowDecimals={false}
            width={44}
            tick={TICK}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<ChartNote />} cursor={{ fill: "#dbe8fd" }} />
          <Bar
            dataKey="votes"
            fill={BAR_COLOR}
            maxBarSize={140}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
          <ReferenceLine
            y={average}
            stroke="#475569"
            strokeWidth={1.5}
            strokeDasharray="6 4"
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  );
}
