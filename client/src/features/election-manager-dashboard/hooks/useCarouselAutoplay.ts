import type { CarouselApi } from "features/election-manager-dashboard/components/ui/Carousel";
import { useEffect, useState } from "react";
import type { FocusEvent, PointerEvent } from "react";

const SLIDE_DURATION = 6000;

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

/**
 * Moves a carousel forward on its own. It waits while the mouse is over the carousel or keyboard
 * focus is inside it, and starts paused for people who ask their device for less motion. Moving to
 * another slide by hand gives that slide its full time.
 */
export const useCarouselAutoplay = (api: CarouselApi) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion());
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isRunning = isPlaying && !isHovered && !isFocused;

  useEffect(() => {
    if (!api) return;
    const updateIndex = () => setSelectedIndex(api.selectedScrollSnap());
    updateIndex();
    api.on("select", updateIndex).on("reInit", updateIndex);
    return () => {
      api.off("select", updateIndex).off("reInit", updateIndex);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !isRunning) return;
    const timer = setTimeout(() => api.scrollNext(), SLIDE_DURATION);
    return () => clearTimeout(timer);
  }, [api, isRunning, selectedIndex]);

  return {
    selectedIndex,
    isPlaying,
    togglePlaying: () => setIsPlaying((current) => !current),
    /** Spread these on the carousel so it waits while someone is using it. */
    holdHandlers: {
      onPointerEnter: ({ pointerType }: PointerEvent) =>
        setIsHovered(pointerType === "mouse"),
      onPointerLeave: () => setIsHovered(false),
      // A clicked arrow keeps focus, so only focus from the keyboard counts.
      onFocus: ({ target }: FocusEvent) =>
        setIsFocused(target.matches(":focus-visible")),
      onBlur: () => setIsFocused(false),
    },
  };
};
