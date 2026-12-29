import { render, screen } from "@testing-library/react";
import { BlockProps } from "components/ui/Block";
import { HeadingProps } from "components/ui/Heading";
import { ParagraphProps } from "components/ui/Paragraph";
import { SectionProps } from "components/ui/Section";
import IndustriesServedDetails from "features/home/components/IndustriesServedDetails";
import { vi } from "vitest";

vi.mock("features/home/components/IndustryList", () => ({
  default: () => <div data-testid="industry-list">IndustryList</div>,
}));
vi.mock("components/ui/Section", () => ({
  default: ({ children, ...props }: SectionProps) => (
    <div data-testid="section" {...props}>
      {children}
    </div>
  ),
}));
vi.mock("components/ui/Block", () => ({
  default: ({ children, ...props }: BlockProps) => (
    <div data-testid="block" {...props}>
      {children}
    </div>
  ),
}));
vi.mock("components/ui/Heading", () => ({
  default: ({ children, ...props }: HeadingProps) => (
    <h2 data-testid="heading" {...props}>
      {children}
    </h2>
  ),
}));
vi.mock("components/ui/Paragraph", () => ({
  default: ({ children, ...props }: ParagraphProps) => (
    <p data-testid="paragraph" {...props}>
      {children}
    </p>
  ),
}));

describe("IndustriesServedDetails component", () => {
  it("says whom the app is for", () => {
    render(<IndustriesServedDetails />);

    expect(screen.getByTestId("section")).toHaveClass(
      "text-white",
      "bg-gradient-translucent-blue",
    );

    expect(screen.getByTestId("heading")).toHaveTextContent("Who We Serve");
    expect(screen.getByTestId("paragraph")).toHaveTextContent(
      /Our voting platform is designed to serve a diverse range/i,
    );

    expect(screen.getByTestId("industry-list")).toBeInTheDocument();
  });
});
