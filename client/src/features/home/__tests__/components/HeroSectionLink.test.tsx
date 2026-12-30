import { fireEvent, render, screen } from "@testing-library/react";
import { BlockProps } from "components/ui/Block";
import HeroSectionLink from "features/home/components/HeroSectionLink";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

import { renderWithSlowPage } from "@/__tests__/testUtils/renderWithSlowPage";

vi.mock("components/ui/Block", () => ({
  default: ({ children, ...props }: BlockProps) => (
    <div data-testid="block" {...props}>
      {children}
    </div>
  ),
}));

describe("HeroSectionLink", () => {
  const renderComponent = (props = { userIsAuthenticated: true }) =>
    render(
      <MemoryRouter>
        <HeroSectionLink {...props} />
      </MemoryRouter>,
    );

  it("renders only a dashboard link for authenticated users", () => {
    renderComponent({ userIsAuthenticated: true });

    const link = screen.getByRole("link");
    expect(link).toHaveTextContent("Go to Dashboard");
    expect(link).toHaveAttribute("href", "/dashboard");
  });

  it("renders sign up and sign in links for unauthenticated users", () => {
    renderComponent({ userIsAuthenticated: false });

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);

    expect(links[0]).toHaveTextContent("Sign Up");
    expect(links[0]).toHaveClass("hero-sign-up-btn");
    expect(links[0]).toHaveAttribute("href", "/signup-start");

    expect(links[1]).toHaveTextContent("Sign In");
    expect(links[1]).toHaveClass("hero-sign-in-btn");
    expect(links[1]).toHaveAttribute("href", "/signin");
  });

  it.each([
    ["Go to Dashboard", "/dashboard", true],
    ["Sign Up", "/signup-start", false],
    ["Sign In", "/signin", false],
  ])(
    "shows that the page %s opens is loading",
    async (name, path, userIsAuthenticated) => {
      const { openPage } = renderWithSlowPage(
        <HeroSectionLink userIsAuthenticated={userIsAuthenticated} />,
        path,
      );
      const link = screen.getByRole("link", { name });

      fireEvent.click(link);
      // global.css shows a spinner in links with this class
      expect(link).toHaveClass("pending");

      await openPage();
      expect(
        await screen.findByRole("heading", { name: "New page" }),
      ).toBeInTheDocument();
    },
  );
});
