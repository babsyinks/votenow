import { cn } from "features/election-manager-dashboard/lib/utils";
import type { ReactNode } from "react";

interface ElectionPreviewCardProps {
  name: string;
  /** What the card says, from top to bottom. */
  children: ReactNode;
  /** A picture that sums the election up. It goes under the text on phones. */
  visual: ReactNode;
  /** The card's colours, which tell the statuses apart. */
  className: string;
}

/** The frame every status shares, so that all previews have the same dimensions. */
export const ElectionPreviewCard = ({
  name,
  children,
  visual,
  className,
}: ElectionPreviewCardProps) => (
  <article
    aria-label={name}
    className={cn(
      "flex h-full min-h-[38.5rem] flex-col items-center justify-between gap-6 rounded-[28px]",
      "px-8 py-9 md:min-h-[23.75rem] md:flex-row md:px-12",
      className,
    )}
  >
    <div className="flex w-full min-w-0 flex-1 flex-col items-start justify-center gap-4">
      {children}
    </div>
    <div className="shrink-0">{visual}</div>
  </article>
);

/** Very long names are cut so that they can't make one card taller than the rest. */
export const ElectionPreviewTitle = ({
  children,
  className,
}: {
  children: string;
  className?: string;
}) => (
  <h2
    className={cn(
      "line-clamp-3 max-w-full text-balance break-words text-[26px] font-bold leading-[1.15]",
      "tracking-tight md:line-clamp-2 md:text-3xl lg:text-[34px]",
      className,
    )}
  >
    {children}
  </h2>
);
