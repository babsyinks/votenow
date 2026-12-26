import { cn } from "features/election-manager-dashboard/lib/utils";

interface CalendarPageProps {
  heading: string;
  day: string;
  footer: string;
  className?: string;
  headingClassName?: string;
}

/** A page torn from a wall calendar, showing one day. */
export const CalendarPage = ({
  heading,
  day,
  footer,
  className,
  headingClassName,
}: CalendarPageProps) => (
  <p
    className={cn(
      "flex w-48 flex-col items-center overflow-hidden rounded-3xl text-navy md:w-60",
      className,
    )}
  >
    <span
      className={cn(
        "w-full py-2.5 text-center text-lg font-bold md:py-3",
        headingClassName,
      )}
    >
      {heading}
    </span>{" "}
    <span className="pt-4 text-7xl font-bold leading-none tracking-tighter md:pt-6 md:text-8xl">
      {day}
    </span>{" "}
    <span className="pb-4 pt-2 text-[15px] md:pb-6 md:pt-3">{footer}</span>
  </p>
);
