import { render, screen } from "@testing-library/react";
import ContestantProfileLink from "features/election/components/contestant/buttons/ContestantProfileLink";
import { MemoryRouter, Route, Routes } from "react-router-dom";

describe("ContestantProfileLink", () => {
  it("opens the contestant's profile in a new tab, so the ballot stays open", () => {
    const contestant = {
      contestant_id: "c1",
      firstname: "Ada",
      surname: "Obi",
    };
    render(
      <MemoryRouter initialEntries={["/Ab3dE6gH/vote"]}>
        <Routes>
          <Route
            path="/:shortLink/vote"
            element={<ContestantProfileLink contestant={contestant} />}
          />
        </Routes>
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", {
      name: "View Profile of Ada Obi (opens in a new tab)",
    });
    expect(link).toHaveTextContent("View Profile");
    expect(link).toHaveAttribute("href", "/Ab3dE6gH/contestants/c1");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
