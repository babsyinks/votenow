import { render, screen } from "@testing-library/react";
import PreElectionCountDown from "features/timer/components/preElectionTimer/PreElectionCountDown";
import type { MultiLayerWrapperProps } from "layout/MultiLayerWrapper";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

vi.mock("layout/MultiLayerWrapper", () => ({
  default: ({ children }: MultiLayerWrapperProps) => (
    <div data-testid="multi-layer-wrapper">{children}</div>
  ),
}));

vi.mock(
  "features/timer/components/preElectionTimer/PreElectionCountDownTimer",
  () => ({
    default: ({ endTime }: { endTime: number }) => (
      <div data-testid="pre-election-timer">Timer: {endTime}</div>
    ),
  }),
);

const renderCountDown = (endTime: number, address = "/Ab3dE6gH/vote") =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <PreElectionCountDown endTime={endTime} shortLink="Ab3dE6gH" />
    </MemoryRouter>,
  );

describe("PreElectionCountDown", () => {
  it("renders headings and timer correctly", () => {
    renderCountDown(12345);

    expect(
      screen.getByRole("heading", { name: /The Election Will Start In:/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Please Come Back To Vote Then\./i }),
    ).toBeInTheDocument();

    expect(screen.getByTestId("multi-layer-wrapper")).toBeInTheDocument();

    expect(screen.getByTestId("pre-election-timer")).toHaveTextContent(
      "Timer: 12345",
    );
  });

  it("passes the endTime prop to PreElectionCountDownTimer", () => {
    renderCountDown(98765);
    expect(screen.getByTestId("pre-election-timer")).toHaveTextContent(
      "Timer: 98765",
    );
  });

  it.each([
    ["Profiles", "contestants", ""],
    ["Profiles", "contestants", "#48217730-K7PM9QXT"],
    ["Manifestos", "manifestos", ""],
    ["Manifestos", "manifestos", "#48217730-K7PM9QXT"],
  ])(
    "opens the contestants' %s in a new tab, at /%s with the voter's codes if there are any: %s",
    (name, path, codes) => {
      renderCountDown(12345, `/Ab3dE6gH/vote${codes}`);
      const link = screen.getByRole("link", {
        name: `View Contestants ${name} (opens in a new tab)`,
      });
      expect(link).toHaveTextContent(`View Contestants ${name}`);
      expect(link).toHaveAttribute("href", `/Ab3dE6gH/${path}${codes}`);
      expect(link).toHaveAttribute("target", "_blank");
    },
  );
});
