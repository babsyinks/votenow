import { Info } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./Tooltip";

interface InfoTooltipProps {
  /** Names the button for screen readers, e.g. "About live vote results". */
  label: string;
  children: ReactNode;
}

/** An info button that explains what is next to it when it is hovered, focused or tapped. */
export const InfoTooltip = ({ label, children }: InfoTooltipProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip open={isOpen} onOpenChange={setIsOpen}>
        <TooltipTrigger
          type="button"
          aria-label={label}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-transparent text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={(event) => {
            // A click closes tooltips by default, but touch screens have no other way to open one.
            event.preventDefault();
            setIsOpen(true);
          }}
        >
          <Info className="size-5" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          collisionPadding={12}
          className="flex max-w-[min(20rem,85vw)] flex-col gap-2 px-4 py-3 [&_p]:m-0"
        >
          {children}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
