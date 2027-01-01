import { useState } from "react";
import type { ReactNode } from "react";

/**
 * Stands in for embla-carousel-react, which needs a real page layout. It keeps track of the
 * current slide and loops, as the real one does with the loop option.
 */
const createApi = () => {
  const listeners = new Map<string, Set<(api: unknown) => void>>();
  let index = 0;
  let count = 1;
  const api = {
    setCount: (slides: number) => (count = slides),
    selectedScrollSnap: () => index,
    canScrollPrev: () => true,
    canScrollNext: () => true,
    scrollNext: () => select(index + 1),
    scrollPrev: () => select(index - 1),
    on: (event: string, listener: (api: unknown) => void) => {
      listeners.set(event, (listeners.get(event) ?? new Set()).add(listener));
      return api;
    },
    off: (event: string, listener: (api: unknown) => void) => {
      listeners.get(event)?.delete(listener);
      return api;
    },
  };
  const select = (next: number) => {
    index = (next + count) % count;
    listeners.get("select")?.forEach((listener) => listener(api));
  };
  return api;
};

export type FakeEmblaApi = ReturnType<typeof createApi>;
export const createFakeEmblaApi = createApi;

export default function useEmblaCarousel(): [
  (viewport: HTMLElement | null) => void,
  FakeEmblaApi,
  ReactNode?,
] {
  const [api] = useState(createApi);
  return [
    (viewport) =>
      viewport &&
      api.setCount(
        viewport.querySelectorAll("[aria-roledescription=slide]").length,
      ),
    api,
  ];
}
