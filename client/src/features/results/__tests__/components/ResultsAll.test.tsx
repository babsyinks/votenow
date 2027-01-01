import { fireEvent, render, screen, within } from "@testing-library/react";
import ResultsAll from "features/results/components/ResultsAll";

import { createPosition } from "../testData/votes";

const renderResults = () =>
  render(
    <ResultsAll
      electionName="Student Union Election"
      result={[
        createPosition("President", {
          "Ashley Ava": 0,
          "West Andrew": 2,
          "Steve Carter": 1,
        }),
        createPosition("Vice President", { "Obi Ada": 1, "Musa Bola": 1 }),
        createPosition("Treasurer", { "Eze Tolu": 0 }),
      ]}
    />,
  );

const getWinner = () => within(screen.getByRole("region", { name: "Winner" }));
const getRows = () =>
  screen.getAllByRole("listitem").map(({ textContent }) => textContent);
const openPosition = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

describe("ResultsAll", () => {
  it("shows the first position's winner and everyone's votes", () => {
    renderResults();
    expect(
      screen.getByRole("heading", { level: 1, name: "Election Results" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Student Union Election")).toBeInTheDocument();

    const winner = getWinner();
    expect(winner.getByRole("heading")).toHaveTextContent("West Andrew");
    expect(winner.getByText("Won the election")).toBeInTheDocument();
    expect(winner.getByText("67% of 3 votes cast")).toBeInTheDocument();
    expect(getRows()).toEqual([
      "West Andrew 1st2 votes (67%)WA",
      "Steve Carter 2nd1 vote (33%)SC",
      "Ashley Ava 3rd0 votes (0%)AA",
    ]);
  });

  it("shows everyone who tied when another position is chosen", () => {
    renderResults();
    openPosition("Vice President");

    const winner = getWinner();
    expect(winner.getByRole("heading")).toHaveTextContent(
      "Obi Ada and Musa Bola",
    );
    expect(winner.getByText("Tie")).toBeInTheDocument();
    expect(winner.getByText("1 vote each")).toBeInTheDocument();
    expect(winner.queryByText("Won the election")).not.toBeInTheDocument();
    expect(getRows()).toEqual([
      "Obi Ada 1st1 vote (50%)OA",
      "Musa Bola 1st1 vote (50%)MB",
    ]);
  });

  it("doesn't name a winner when nobody voted", () => {
    renderResults();
    openPosition("Treasurer");

    const winner = getWinner();
    expect(winner.getByRole("heading")).toHaveTextContent("No votes");
    expect(
      winner.getByText("Nobody voted for this position."),
    ).toBeInTheDocument();
    expect(winner.queryByText("Won the election")).not.toBeInTheDocument();
    expect(getRows()).toEqual(["Eze Tolu 0 votes (0%)ET"]);
  });

  it("puts each handle at the contestant's share of the votes", () => {
    renderResults();
    const sliders = screen
      .getAllByRole("listitem")
      .map((row) => row.querySelector<HTMLElement>(".slider"));
    const shares = sliders.map((slider) =>
      Number(slider?.style.getPropertyValue("--share")).toFixed(2),
    );
    expect(shares).toEqual(["0.67", "0.33", "0.00"]);
  });
});
