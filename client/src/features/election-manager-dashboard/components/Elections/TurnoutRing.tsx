interface TurnoutRingProps {
  votedCount: number;
  /** How many people can vote. Without it the ring stays empty and only shows the count. */
  voterCount?: number;
}

const RADIUS = 102;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CIRCLE_PROPS = {
  cx: 120,
  cy: 120,
  r: RADIUS,
  fill: "none",
  strokeWidth: 22,
};

/** Shows how many people have voted, and fills up as more of those who can vote do. */
export const TurnoutRing = ({ votedCount, voterCount }: TurnoutRingProps) => {
  const share = voterCount ? Math.min(votedCount / voterCount, 1) : 0;

  return (
    <div className="relative size-48 md:size-60">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <circle {...CIRCLE_PROPS} className="stroke-white/20" />
        {share > 0 && (
          <circle
            {...CIRCLE_PROPS}
            className="stroke-amber-400"
            strokeLinecap="round"
            strokeDasharray={`${share * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            transform="rotate(-90 120 120)"
          />
        )}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center gap-1">
        <span className="text-5xl font-bold leading-none tracking-tighter md:text-[56px]">
          {votedCount.toLocaleString()}
        </span>{" "}
        <span className="text-[15px]">
          {voterCount
            ? `of ${voterCount.toLocaleString()} voted`
            : "voted so far"}
        </span>
      </p>
    </div>
  );
};
