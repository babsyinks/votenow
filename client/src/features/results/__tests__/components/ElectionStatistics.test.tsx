import { render, screen } from "@testing-library/react";
import ElectionStatistics from "features/results/components/ElectionStatistics";

const contestant = (id: string, firstname: string, votes: string[]) => ({
  contestant_id: id,
  firstname,
  surname: "Obi",
  manifesto: "",
  picture: "",
  votes,
});

describe("ElectionStatistics", () => {
  it("counts each voter once and orders contestants by votes", () => {
    render(
      <ElectionStatistics
        result={[
          {
            position: "president",
            positionVotes: ["u1", "u2", "u3"],
            contestants: [
              contestant("c1", "Ada", ["u1"]),
              contestant("c2", "Tolu", ["u2", "u3"]),
            ],
          },
          {
            position: "secretary",
            positionVotes: ["u1"],
            contestants: [contestant("c3", "Musa", ["u1"])],
          },
        ]}
      />,
    );

    expect(
      screen.getByText("3 voters took part across 2 positions."),
    ).toBeInTheDocument();
    const rows = screen.getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Tolu Obi2 votes (67%)");
    expect(rows[1]).toHaveTextContent("Ada Obi1 vote (33%)");
  });

  it("shows 0% when a position has no votes", () => {
    render(
      <ElectionStatistics
        result={[
          {
            position: "president",
            positionVotes: [],
            contestants: [contestant("c1", "Ada", [])],
          },
        ]}
      />,
    );

    expect(screen.getByText("0 votes (0%)")).toBeInTheDocument();
  });
});
