import { act, fireEvent, render, screen } from "@testing-library/react";
import { createFakeEmblaApi } from "features/election-manager-dashboard/__tests__/fakeEmbla";
import type { CarouselApi } from "features/election-manager-dashboard/components/ui/Carousel";
import { vi } from "vitest";

import { useCarouselAutoplay } from "../useCarouselAutoplay";

const createApi = () => {
  const api = createFakeEmblaApi();
  api.setCount(3);
  return api;
};

const Carousel = ({ api }: { api: ReturnType<typeof createApi> }) => {
  const { selectedIndex, togglePlaying, holdHandlers } = useCarouselAutoplay(
    api as unknown as CarouselApi,
  );
  return (
    <div data-testid="carousel" {...holdHandlers}>
      <p>Slide {selectedIndex}</p>
      <button onClick={togglePlaying}>Toggle</button>
    </div>
  );
};

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
// jsdom has no PointerEvent, so the kind of pointer has to be added by hand.
const enterWith = (pointerType: string) => {
  const event = new MouseEvent("pointerover", { bubbles: true });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  fireEvent(screen.getByTestId("carousel"), event);
};

describe("useCarouselAutoplay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("moves on by itself and starts again after the last slide", () => {
    render(<Carousel api={createApi()} />);
    expect(screen.getByText("Slide 0")).toBeInTheDocument();
    wait(6000);
    expect(screen.getByText("Slide 1")).toBeInTheDocument();
    wait(6000);
    wait(6000);
    expect(screen.getByText("Slide 0")).toBeInTheDocument();
  });

  it("gives a slide its full time after moving by hand", () => {
    const api = createApi();
    render(<Carousel api={api} />);
    wait(5000);
    act(() => api.scrollNext());
    wait(5000);
    expect(screen.getByText("Slide 1")).toBeInTheDocument();
    wait(1000);
    expect(screen.getByText("Slide 2")).toBeInTheDocument();
  });

  it("waits while the mouse is over it, but not after a tap", () => {
    render(<Carousel api={createApi()} />);
    enterWith("mouse");
    wait(20000);
    expect(screen.getByText("Slide 0")).toBeInTheDocument();
    fireEvent.pointerOut(screen.getByTestId("carousel"));
    enterWith("touch");
    wait(6000);
    expect(screen.getByText("Slide 1")).toBeInTheDocument();
  });

  it("stays put while paused", () => {
    render(<Carousel api={createApi()} />);
    fireEvent.click(screen.getByText("Toggle"));
    wait(20000);
    expect(screen.getByText("Slide 0")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Toggle"));
    wait(6000);
    expect(screen.getByText("Slide 1")).toBeInTheDocument();
  });

  it("starts paused for people who prefer less motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<Carousel api={createApi()} />);
    wait(20000);
    expect(screen.getByText("Slide 0")).toBeInTheDocument();
  });
});
