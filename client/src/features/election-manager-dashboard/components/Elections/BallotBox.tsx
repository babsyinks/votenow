interface BallotBoxProps {
  figure: string;
  caption: string;
}

/** A ballot box with the number of people who voted on its front. */
export const BallotBox = ({ figure, caption }: BallotBoxProps) => (
  <div className="relative size-48 md:size-60">
    <svg viewBox="0 0 240 240" aria-hidden="true">
      <rect x="76" y="14" width="88" height="90" rx="10" fill="#ffffff" />
      <path
        d="m100 50 14 14 28-30"
        fill="none"
        stroke="#16a34a"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="28" y="110" width="184" height="116" rx="16" fill="#2563eb" />
      <rect x="12" y="80" width="216" height="36" rx="14" fill="#60a5fa" />
      <rect x="64" y="80" width="112" height="9" rx="4.5" fill="#0f2a6b" />
    </svg>
    <p className="absolute inset-x-[12%] bottom-[6%] top-[49%] flex flex-col items-center justify-center gap-1">
      <span className="text-[40px] font-bold leading-none tracking-tighter md:text-5xl">
        {figure}
      </span>{" "}
      <span className="text-center text-[13px] md:text-[15px]">{caption}</span>
    </p>
  </div>
);
