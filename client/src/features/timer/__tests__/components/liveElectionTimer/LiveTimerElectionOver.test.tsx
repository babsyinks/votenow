import { render, screen } from "@testing-library/react";
import type { SpanProps } from "components/ui/Span";
import { vi } from "vitest";

import LiveTimerElectionOver from "../../../components/liveElectionTimer/LiveTimerElectionOver";

vi.mock("components/ui/Span", () => {
  return {
    default: ({ children, className }: SpanProps) => (
      <span data-testid="custom-span" className={className}>
        {children}
      </span>
    ),
  };
});

describe("LiveTimerElectionOver", () => {
  test("renders the correct message", () => {
    render(<LiveTimerElectionOver />);
    expect(screen.getByText("Election Is Now Over!")).toBeInTheDocument();
  });

  test("applies the correct class name", () => {
    render(<LiveTimerElectionOver />);
    const span = screen.getByTestId("custom-span");
    expect(span).toHaveClass("text-red");
  });

  test("uses the Span component", () => {
    render(<LiveTimerElectionOver />);
    expect(screen.getByTestId("custom-span").tagName.toLowerCase()).toBe(
      "span",
    );
  });
});
