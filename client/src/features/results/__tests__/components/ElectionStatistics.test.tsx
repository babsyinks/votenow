import { fireEvent, render, screen, within } from "@testing-library/react";
// Loaded ahead, as the page only waits for it when the charts are opened
import "features/results/components/chart/StatisticsCharts";
import ElectionStatistics from "features/results/components/ElectionStatistics";
import type { VotingRecord } from "features/results/types/votingRecord.type";
import { cloneElement, type ReactElement } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";

import { createPosition } from "../testData/votes";
import { votingRecord } from "../testData/votingRecord";

// jsdom has no layout, so a chart would never get a size to draw itself in
vi.mock("recharts", async (importActual) => ({
  ...(await importActual<typeof import("recharts")>()),
  ResponsiveContainer: ({
    children,
  }: {
    children: ReactElement<{ width: number; height: number }>;
  }) => cloneElement(children, { width: 800, height: 400 }),
}));

const result = [
  createPosition("president", { "Obi Ada": 1, "Eze Tolu": 3 }),
  createPosition("treasurer", { "Musa Kemi": 2 }),
];

const setup = (
  voting: Partial<VotingRecord> = {},
  positions = result,
  address = "/abc/statistics",
) =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route
          path="/:shortLink/statistics"
          element={
            <ElectionStatistics
              electionName="Executive Election"
              result={positions}
              voting={{ ...votingRecord, ...voting }}
            />
          }
        />
      </Routes>
    </MemoryRouter>,
  );

const getRegion = (name: string) =>
  within(screen.getByRole("region", { name }));

const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

describe("ElectionStatistics", () => {
  it("shows the turnout and the other headline figures", () => {
    setup();
    expect(
      screen.getByRole("heading", { name: "Voter Turnout: 50%" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("4 of 8 people on the voter list voted. 4 did not."),
    ).toBeInTheDocument();
    const getFigure = (label: string) =>
      screen.getByText(label).parentElement?.textContent;
    expect(getFigure("Peak voting period")).toContain(
      "2 PM to 3 PMDec 29, 2026 · 3 votes came in",
    );
    expect(getFigure("Complete ballots")).toContain(
      "50%2 of 4 voters voted for every position",
    );
    expect(getFigure("Average votes per voter")).toContain(
      "1.5 of 2give or take 0.5",
    );
    expect(getFigure("Closest race")).toContain(
      "PresidentWon by 2 votes (50 percentage points)",
    );
  });

  it("doesn't make up a turnout when there was no voter list", () => {
    setup({ permittedCount: null });
    expect(
      screen.getByText(/^4 people voted\. There was no voter list/),
    ).toBeInTheDocument();
  });

  it("lists when people voted on the busiest day, and on any day that is chosen", () => {
    setup();
    const times = getRegion("When People Voted");
    const getRows = () =>
      times.getAllByRole("listitem").map(({ textContent }) => textContent);
    expect(getRows()).toEqual([
      "2 PM to 3 PMPeak3 people voted 3 votes",
      "4 PM to 5 PMNo new voters 1 vote",
    ]);

    expect(times.getByRole("gridcell", { name: "27" })).toBeDisabled();
    fireEvent.click(times.getByRole("gridcell", { name: "28 1 voted" }));
    expect(times.getByText("Dec 28, 2026")).toBeInTheDocument();
    expect(getRows()).toEqual(["9 AM to 10 AM1 person voted 2 votes"]);
  });

  it("shows how many people voted for each position", () => {
    setup();
    const positions = getRegion("Votes By Position");
    expect(positions.getByText(/^On average, 3 people/)).toBeInTheDocument();
    const [president, treasurer] = positions.getAllByRole("listitem");
    expect(president).toHaveTextContent("4 people voted 100% of voters");
    expect(treasurer).toHaveTextContent(
      "2 people voted 50% of voters · 2 left it out",
    );
  });

  it("shows every contestant's votes, from the most to the fewest", () => {
    setup();
    const table = screen.getByRole("table", { name: /president/ });
    expect(
      within(table)
        .getAllByRole("row")
        .map(({ textContent }) => textContent),
    ).toEqual(["ContestantVotesShare", "Eze Tolu375%", "Obi Ada125%"]);
    expect(
      screen.getByText("Nobody else stood for this position."),
    ).toBeInTheDocument();
  });

  it("leaves out what makes no sense when nobody voted", () => {
    const none = { firstVoteAt: null, halfVotedAt: null, lastVoteAt: null };
    setup({ ...none, periods: [] }, [
      createPosition("president", { "Obi Ada": 0, "Eze Tolu": 0 }),
    ]);
    expect(screen.queryByText("When People Voted")).not.toBeInTheDocument();
    expect(screen.queryByText("Closest race")).not.toBeInTheDocument();
    expect(
      screen.getByText("Nobody voted for this position."),
    ).toBeInTheDocument();
  });
});

describe("the charts of the statistics", () => {
  const open = async (positions = result) => {
    const { container } = setup({}, positions);
    fireEvent.click(screen.getByRole("link", { name: "View Chart" }));
    await screen.findByRole("group", { name: "What to show" });
    return container;
  };

  it("replace the figures, and lead back to them", async () => {
    await open();
    expect(screen.queryByText("Voter Turnout")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "View Figures" }));
    expect(screen.getByText("Voter Turnout")).toBeInTheDocument();
  });

  it("can be opened by their own address", async () => {
    setup({}, result, "/abc/statistics?view=chart");
    expect(await screen.findByText(/^Bar chart of each/)).toBeInTheDocument();
  });

  it("show a position's results as bars or as a pie", async () => {
    const container = await open();
    expect(container.querySelectorAll(".recharts-bar-rectangle")).toHaveLength(
      2,
    );
    click("Pie Chart");
    expect(container.querySelectorAll(".recharts-pie-sector")).toHaveLength(2);
    expect(
      screen.getAllByRole("listitem").map(({ textContent }) => textContent),
    ).toEqual(["Eze Tolu 3 votes (75%)", "Obi Ada 1 vote (25%)"]);

    click("treasurer");
    expect(screen.getByText("Musa Kemi")).toBeInTheDocument();
  });

  it("don't offer a pie for more contestants than one can show clearly", async () => {
    const names = ["Ada", "Ben", "Cat", "Dan", "Eve", "Fay"];
    await open([
      createPosition(
        "president",
        Object.fromEntries(names.map((name) => [`Obi ${name}`, 1])),
      ),
    ]);
    expect(
      screen.queryByRole("button", { name: "Pie Chart" }),
    ).not.toBeInTheDocument();
  });

  it("show the votes for each position, and when votes came in", async () => {
    const container = await open();
    const countBars = () =>
      container.querySelectorAll(".recharts-bar-rectangle").length;
    click("Votes By Position");
    expect(countBars()).toBe(2);
    click("Voting Times");
    expect(screen.getByText("Votes Per Hour")).toBeInTheDocument();
    expect(
      screen.getByText(/The line is the average, 0\.2/),
    ).toBeInTheDocument();
    expect(countBars()).toBe(34);
  });
});
