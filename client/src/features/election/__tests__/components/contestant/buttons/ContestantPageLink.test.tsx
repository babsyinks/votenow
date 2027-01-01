import { render, screen } from "@testing-library/react";
import ContestantPageLink from "features/election/components/contestant/buttons/ContestantPageLink";
import { MemoryRouter, Route, Routes } from "react-router-dom";

describe("ContestantPageLink", () => {
  it.each([
    ["profile", "View Profile", "/Ab3dE6gH/contestants/c1"],
    ["manifesto", "Read Manifesto", "/Ab3dE6gH/manifestos/c1"],
  ] as const)(
    "opens the contestant's %s in a new tab, so the ballot stays open",
    (topic, action, address) => {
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
              element={
                <ContestantPageLink topic={topic} contestant={contestant} />
              }
            />
          </Routes>
        </MemoryRouter>,
      );
      const link = screen.getByRole("link", {
        name: `${action} of Ada Obi (opens in a new tab)`,
      });
      expect(link).toHaveTextContent(action);
      expect(link).toHaveAttribute("href", address);
      expect(link).toHaveAttribute("target", "_blank");
    },
  );
});
