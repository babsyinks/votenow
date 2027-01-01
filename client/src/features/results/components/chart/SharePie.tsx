import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  type PieLabelRenderProps,
} from "recharts";

import ChartNote, { type ChartRow } from "./ChartNote";
import { PIE_COLORS } from "./chartStyle";
import styles from "./SharePie.module.css";
import { formatShare } from "../../helpers/formatShare";

const SIZE = 340;
/** A smaller slice has no room for its share. The list beside the pie has all of them. */
const LABELLED_SHARE = 0.07;

const renderShare = ({
  cx,
  cy,
  midAngle = 0,
  outerRadius,
  percent = 0,
  index = 0,
}: PieLabelRenderProps) => {
  if (percent < LABELLED_SHARE) return null;
  const angle = (-midAngle * Math.PI) / 180;
  // The middle of a full circle, or else between the middle and the edge
  const distance = percent === 1 ? 0 : Number(outerRadius) * 0.64;
  return (
    <text
      x={Number(cx) + distance * Math.cos(angle)}
      y={Number(cy) + distance * Math.sin(angle)}
      fill={PIE_COLORS[index].text}
      fontSize={20}
      fontWeight={700}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {formatShare(percent)}
    </text>
  );
};

/** A slice for each contestant with votes, with a list of who is who. */
export default function SharePie({ rows }: { rows: ChartRow[] }) {
  return (
    <div className={styles.chart}>
      <div className={styles.pie}>
        <ResponsiveContainer width="100%" height={SIZE}>
          <PieChart accessibilityLayer>
            <Tooltip content={<ChartNote />} />
            <Pie
              data={rows}
              dataKey="votes"
              nameKey="name"
              outerRadius="96%"
              startAngle={90}
              endAngle={-270}
              stroke="#e6f0ff"
              strokeWidth={rows.length > 1 ? 3 : 0}
              label={renderShare}
              labelLine={false}
              isAnimationActive={false}
            >
              {rows.map(({ name }, index) => (
                <Cell key={name} fill={PIE_COLORS[index].fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className={styles.names}>
        {rows.map(({ name, note }, index) => (
          <li key={name}>
            <span
              className={styles.color}
              style={{ background: PIE_COLORS[index].fill }}
              aria-hidden="true"
            />
            <span className={styles.name}>{name}</span>{" "}
            <strong>{note.figure}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
