import { render, screen } from "@testing-library/react";
import heroImage from "assets/images/vote-hero.webp";
import { ImgProps } from "components/ui/Img";
import HeroSectionImage from "features/home/components/HeroSectionImage";
import { vi } from "vitest";

vi.mock("components/ui/Img", () => ({
  default: (props: ImgProps) => <img data-testid="hero-img" {...props} />,
}));

describe("HeroSectionImage", () => {
  it("renders the image with correct attributes", () => {
    render(<HeroSectionImage />);

    const img = screen.getByTestId("hero-img");
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", heroImage);
    expect(img).toHaveAttribute("alt", "Voting illustration");
    expect(img).toHaveClass("border-rounded-1r");
    // Keeps its place on the page free while it loads
    expect(img).toHaveAttribute("width", "1024");
    expect(img).toHaveAttribute("height", "1024");
  });
});
