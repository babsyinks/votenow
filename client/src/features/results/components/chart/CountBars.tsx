import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartNote, { type ChartRow } from "./ChartNote";
import { BAR_COLOR, GRID_COLOR, TICK } from "./chartStyle";

const ROW_HEIGHT = 58;
const AXIS_HEIGHT = 30;

/** Leaves room for the longest word, as names only break between words. */
const getNameWidth = (rows: ChartRow[]) => {
  const words = rows.flatMap(({ name }) => name.split(" "));
  const longest = Math.max(...words.map(({ length }) => length));
  return Math.min(190, Math.max(100, longest * 8.5 + 16));
};

/** A bar for each contestant or position, with its votes at the end. */
export default function CountBars({ rows }: { rows: ChartRow[] }) {
  return (
    <ResponsiveContainer
      width="100%"
      height={rows.length * ROW_HEIGHT + AXIS_HEIGHT}
    >
      <BarChart
        data={rows}
        layout="vertical"
        margin={{ left: 10, right: 48 }}
        accessibilityLayer
      >
        <CartesianGrid horizontal={false} stroke={GRID_COLOR} />
        <XAxis
          type="number"
          allowDecimals={false}
          height={AXIS_HEIGHT}
          tick={TICK}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={getNameWidth(rows)}
          tick={{ ...TICK, fill: "#0f172a" }}
          tickLine={false}
          axisLine={{ stroke: GRID_COLOR }}
        />
        <Tooltip content={<ChartNote />} cursor={{ fill: "#dbe8fd" }} />
        <Bar
          dataKey="votes"
          fill={BAR_COLOR}
          barSize={24}
          radius={[0, 4, 4, 0]}
          isAnimationActive={false}
        >
          <LabelList
            dataKey="votes"
            position="right"
            fill="#0f172a"
            fontSize={16}
            fontWeight={700}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
