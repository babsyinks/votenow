import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import MainHeader from "layout/MainHeader";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";

vi.mock("features/auth/components/SignOutButton", () => ({
  default: ({ variant }: { variant: string }) => (
    <button data-variant={variant}>Sign Out</button>
  ),
}));

describe("MainHeader Component", () => {
  test("renders the logo as a link to the homepage", () => {
    render(<MainHeader />, { wrapper: MemoryRouter });

    expect(screen.getByRole("img", { name: "VoteNow" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "VoteNow homepage" }),
    ).toHaveAttribute("href", "/");
  });

  test("renders email and phone text in the DOM (accessible to assistive tech)", () => {
    render(<MainHeader />, { wrapper: MemoryRouter });
    expect(screen.getByText("multac@proton.me")).toBeInTheDocument();
    expect(screen.getByText("+234 (805) 175-0010")).toBeInTheDocument();
  });

  test("renders two contact links with correct hrefs and accessible names", () => {
    render(<MainHeader />, { wrapper: MemoryRouter });

    const emailLink = screen.getByRole("link", { name: /multac@proton.me/i });
    const phoneLink = screen.getByRole("link", {
      name: /\+234 \(805\) 175-0010/i,
    });

    expect(emailLink).toHaveAttribute("href", "mailto:multac@proton.me");
    expect(phoneLink).toHaveAttribute("href", "tel:+2348051750010");

    // The logo is the third link
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  test("icons are presentational and do not affect accessible names", () => {
    render(<MainHeader />, { wrapper: MemoryRouter });

    const emailLink = screen.getByRole("link", { name: "multac@proton.me" });
    const phoneLink = screen.getByRole("link", { name: "+234 (805) 175-0010" });

    expect(emailLink).toHaveAccessibleName("multac@proton.me");
    expect(phoneLink).toHaveAccessibleName("+234 (805) 175-0010");
  });

  test("renders the sign-out button in the header for authenticated users", () => {
    render(<MainHeader userIsAuthenticated />, { wrapper: MemoryRouter });

    expect(screen.getByRole("banner")).toContainElement(
      screen.getByRole("button", { name: "Sign Out" }),
    );
    expect(screen.getByRole("button", { name: "Sign Out" })).toHaveAttribute(
      "data-variant",
      "on-dark",
    );
  });

  test("does not render a sign-out button when unauthenticated", () => {
    render(<MainHeader />, { wrapper: MemoryRouter });

    expect(
      screen.queryByRole("button", { name: "Sign Out" }),
    ).not.toBeInTheDocument();
  });
});
