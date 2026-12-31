import { fireEvent, render, screen } from "@testing-library/react";
import {
  createElection,
  hoursFromNow,
} from "features/election-manager-dashboard/__tests__/testData";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { vi } from "vitest";

import { ElectionPreview } from "../ElectionPreview";

const renderPreview = (overrides: Partial<Election>) => {
  const election = createElection(overrides);
  const onOpen = vi.fn();
  const { container } = render(
    <ElectionPreview election={election} onOpen={onOpen} />,
  );
  return { election, onOpen, container };
};

const live = {
  status: "live",
  startDate: hoursFromNow(-1),
  endDate: hoursFromNow(1),
  votedCount: 412,
} as const;

describe("ElectionPreview", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ["live", "View progress"],
    ["upcoming", "Continue setup"],
    ["not-scheduled", "Continue setup"],
    ["concluded", "View results"],
  ] as const)("opens an election that is %s", (status, action) => {
    const { election, onOpen } = renderPreview({
      ...live,
      status,
      startDate: hoursFromNow(24),
    });
    expect(
      screen.getByRole("heading", { name: election.name }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: action }));
    expect(onOpen).toHaveBeenCalledWith(election);
  });

  it("fills a live election's ring with the share of people who voted", () => {
    const { container } = renderPreview({ ...live, voterCount: 824 });
    expect(screen.getByText("412")).toBeInTheDocument();
    expect(screen.getByText("of 824 voted")).toBeInTheDocument();
    const [filled, whole] = container
      .querySelector("[stroke-dasharray]")!
      .getAttribute("stroke-dasharray")!
      .split(" ")
      .map(Number);
    expect(filled / whole).toBeCloseTo(0.5);
  });

  it("leaves the ring empty while the number of voters is unknown", () => {
    const { container } = renderPreview(live);
    expect(screen.getByText("voted so far")).toBeInTheDocument();
    expect(
      container.querySelector("[stroke-dasharray]"),
    ).not.toBeInTheDocument();
  });

  it("counts down to an upcoming election and shows the day it opens", () => {
    vi.useFakeTimers({ now: new Date(2027, 0, 5, 9), toFake: ["Date"] });
    const startDate = new Date(2027, 0, 12, 9);
    renderPreview({ status: "upcoming", startDate: startDate.toISOString() });
    expect(screen.getByText("Opens in")).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText("January")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText(/^\w+day, 9:00 am$/)).toBeInTheDocument();
  });

  it("only offers the voting link while people can vote", () => {
    renderPreview({ ...live, status: "concluded" });
    expect(
      screen.queryByRole("button", { name: "Share voting link" }),
    ).not.toBeInTheDocument();
    renderPreview(live);
    expect(
      screen.getByRole("button", { name: "Share voting link" }),
    ).toBeInTheDocument();
  });
});
