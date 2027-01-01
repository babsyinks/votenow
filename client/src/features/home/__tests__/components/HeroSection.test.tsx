import { render, screen } from "@testing-library/react";
import type { BlockProps } from "components/ui/Block";
import type { SectionProps } from "components/ui/Section";
import HeroSection from "features/home/components/HeroSection";
import type { UserAuthStatus } from "features/home/types/userAuthStatus";
import { vi } from "vitest";

vi.mock("components/ui/Section", () => ({
  default: ({ children, type, className }: SectionProps) => (
    <section data-testid="hero-section" data-type={type} className={className}>
      {children}
    </section>
  ),
}));
vi.mock("components/ui/Block", () => ({
  default: ({ children, className, type }: BlockProps) => (
    <div data-testid="block" data-type={type} className={className}>
      {children}
    </div>
  ),
}));
vi.mock("features/home/components/ElectionStatusIndicators", () => ({
  default: () => <div data-testid="election-statuses" />,
}));
vi.mock("features/home/components/HeroSectionMessage", () => ({
  default: () => <div data-testid="hero-message" />,
}));
vi.mock("features/home/components/HeroSectionLink", () => ({
  default: ({ userIsAuthenticated }: UserAuthStatus) => (
    <div data-testid="hero-link">
      {userIsAuthenticated ? "Authenticated" : "Guest"}
    </div>
  ),
}));
vi.mock("features/home/components/HeroSectionImage", () => ({
  default: () => <div data-testid="hero-image" />,
}));

describe("HeroSection", () => {
  it("renders the message, link and image", () => {
    render(<HeroSection userIsAuthenticated={false} />);

    const section = screen.getByTestId("hero-section");
    expect(section).toHaveClass("px-1p5r-py-4r bg-gradient-blue text-white");

    expect(screen.getByTestId("hero-message")).toBeInTheDocument();
    expect(screen.getByTestId("hero-link")).toHaveTextContent("Guest");
    expect(screen.getByTestId("hero-image")).toBeInTheDocument();
  });

  it("tells the link if the user is signed in", () => {
    render(<HeroSection userIsAuthenticated={true} />);

    expect(screen.getByTestId("hero-link")).toHaveTextContent("Authenticated");
  });

  it("shows the statuses of elections only to signed-in users", () => {
    const { rerender } = render(<HeroSection userIsAuthenticated={false} />);
    expect(screen.queryByTestId("election-statuses")).not.toBeInTheDocument();

    rerender(<HeroSection userIsAuthenticated={true} />);
    expect(screen.getByTestId("election-statuses")).toBeInTheDocument();
  });
});
