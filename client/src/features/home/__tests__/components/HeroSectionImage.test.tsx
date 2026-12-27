import { render, screen } from "@testing-library/react";
import heroImage from "assets/images/vote-hero.png";
import { ImgProps } from "components/ui/Img";
import HeroSectionImage from "features/home/components/HeroSectionImage";
import { vi } from "vitest";

vi.mock("components/ui/Img", () => ({
  default: ({ src, alt, className }: ImgProps) => (
    <img data-testid="hero-img" src={src} alt={alt} className={className} />
  ),
}));

describe("HeroSectionImage", () => {
  it("renders the image with correct attributes", () => {
    render(<HeroSectionImage />);

    const img = screen.getByTestId("hero-img");
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", heroImage);
    expect(img).toHaveAttribute("alt", "Voting illustration");
    expect(img).toHaveClass("border-rounded-1r");
  });
});
