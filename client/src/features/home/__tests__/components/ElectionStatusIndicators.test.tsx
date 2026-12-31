import { act, render, screen } from "@testing-library/react";
import type { DashboardElection } from "features/dashboard/types/dashboardTypes";
import ElectionStatusIndicators from "features/home/components/ElectionStatusIndicators";
import { useAxios } from "hooks/useAxios";
import { vi } from "vitest";

vi.mock("hooks/useAxios");

const HOUR = 3600000;
const WEEK = 7 * 24 * HOUR;
const triggerRequest = vi.fn();

const election = (start: number, end: number): DashboardElection => ({
  electionId: `${start} to ${end}`,
  name: "Executives",
  organizationName: "Student Union",
  shortLink: "executives",
  startDate: new Date(Date.now() + start).toISOString(),
  endDate: new Date(Date.now() + end).toISOString(),
  contestantCount: 2,
});

const renderWithElections = (
  elections?: Partial<Record<"active" | "upcoming" | "concluded", unknown[]>>,
) => {
  vi.mocked(useAxios).mockReturnValue({
    response: elections && {
      elections: { active: [], upcoming: [], concluded: [], ...elections },
    },
    error: null,
    triggerRequest,
    clearError: vi.fn(),
  } as unknown as ReturnType<typeof useAxios>);
  return render(<ElectionStatusIndicators />);
};

const messages = () =>
  screen.queryAllByText(/Election/).map(({ textContent }) => textContent);

describe("ElectionStatusIndicators", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("loads the elections of the signed-in user", () => {
    const { container } = renderWithElections();

    expect(triggerRequest).toHaveBeenCalledTimes(1);
    expect(triggerRequest).toHaveBeenCalledWith({
      params: { method: "GET", url: "/api/v1/dashboard" },
    });
    expect(container).toBeEmptyDOMElement();
  });

  it("shows an indicator for each status, and only the live one blinks", () => {
    renderWithElections({
      active: [election(-HOUR, HOUR), election(-2 * HOUR, HOUR)],
      upcoming: [election(HOUR, 2 * HOUR)],
      concluded: [
        election(-3 * HOUR, -HOUR),
        election(-3 * HOUR, -2 * HOUR),
        election(-5 * HOUR, -4 * HOUR),
      ],
    });

    expect(messages()).toEqual([
      "⏳ 1 Election Countdown In Progress",
      "🟢 2 Elections are Live",
      "🏁 3 Elections Have Ended",
    ]);
    expect(screen.getByText(/Live/)).toHaveClass("blink");
    expect(screen.getByText(/Countdown/)).not.toHaveClass("blink");
    expect(screen.getByText(/Ended/)).not.toHaveClass("blink");
  });

  it("shows nothing when the user has no recent elections", () => {
    const { container } = renderWithElections({
      concluded: [election(-WEEK - 2 * HOUR, -WEEK - HOUR)],
    });

    expect(container).toBeEmptyDOMElement();
  });

  it("follows an election as it opens, closes and becomes old", () => {
    renderWithElections({ upcoming: [election(HOUR, 2 * HOUR)] });
    const wait = (time: number) =>
      act(() => {
        vi.setSystemTime(Date.now() + time);
        vi.advanceTimersByTime(1000);
      });
    expect(messages()).toEqual(["⏳ 1 Election Countdown In Progress"]);

    wait(HOUR);
    expect(messages()).toEqual(["🟢 1 Election is Live"]);

    wait(HOUR);
    expect(messages()).toEqual(["🏁 1 Election Has Ended"]);

    wait(WEEK);
    expect(messages()).toEqual([]);
    expect(triggerRequest).toHaveBeenCalledTimes(1);
  });
});
