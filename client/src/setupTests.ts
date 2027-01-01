import "@testing-library/jest-dom";
import { vi } from "vitest";

/** Adds browser features that jsdom does not have. */
const addMissingBrowserFeatures = () => {
  if (typeof window.matchMedia !== "function") {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as unknown as MediaQueryList;
  }

  if (typeof window.ResizeObserver !== "function") {
    window.ResizeObserver = class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    };
  }

  if (typeof window.IntersectionObserver !== "function") {
    window.IntersectionObserver = class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      takeRecords = () => [];
    } as unknown as typeof IntersectionObserver;
  }
};

// Tests of code that runs without a browser have no window
if (typeof window !== "undefined") addMissingBrowserFeatures();
