import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "features/election-manager-dashboard/components/ui/Carousel";
import { useCarouselAutoplay } from "features/election-manager-dashboard/hooks/useCarouselAutoplay";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { Pause, Play } from "lucide-react";
import { useState } from "react";

import { ElectionPreview } from "./ElectionPreview";

interface ElectionPreviewCarouselProps {
  elections: Election[];
  onSelectElection: (election: Election) => void;
}

const ARROW_CLASS_NAME = "h-11 w-11 bg-white shadow-lg";

/** Shows one election at a time, moving on by itself when there are several. */
export const ElectionPreviewCarousel = ({
  elections,
  onSelectElection,
}: ElectionPreviewCarouselProps) => {
  const [api, setApi] = useState<CarouselApi>();
  const { selectedIndex, isPlaying, togglePlaying, holdHandlers } =
    useCarouselAutoplay(api);
  const count = elections.length;
  const PlayIcon = isPlaying ? Pause : Play;

  return (
    <Carousel
      aria-label="Election previews"
      opts={{ loop: true }}
      setApi={setApi}
      {...holdHandlers}
    >
      {/* Keeps the arrows level with the middle of the card. */}
      <div className="relative">
        <CarouselContent
          className="touch-pan-y"
          aria-live={isPlaying ? "off" : "polite"}
        >
          {elections.map((election, index) => (
            <CarouselItem
              key={election.id}
              aria-label={`${index + 1} of ${count}: ${election.name}`}
              // Keeps the off-screen elections out of reach of the keyboard and screen readers.
              {...(index !== selectedIndex && { inert: "" })}
            >
              <ElectionPreview election={election} onOpen={onSelectElection} />
            </CarouselItem>
          ))}
        </CarouselContent>
        {count > 1 && (
          <>
            <CarouselPrevious
              className={`-left-5 ${ARROW_CLASS_NAME}`}
              aria-label="Previous election"
            />
            <CarouselNext
              className={`-right-5 ${ARROW_CLASS_NAME}`}
              aria-label="Next election"
            />
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground">
          <span>
            {Math.min(selectedIndex + 1, count)} of {count}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="text-primary"
            aria-label={isPlaying ? "Pause previews" : "Play previews"}
            onClick={togglePlaying}
          >
            <PlayIcon aria-hidden="true" />
          </Button>
        </div>
      )}
    </Carousel>
  );
};
