import { render, screen } from "@testing-library/react";
import BrandLogo from "components/ui/BrandLogo";

describe("BrandLogo", () => {
  it("shows the logo and the name, announcing the name once", () => {
    const { container } = render(<BrandLogo size={64} />);

    const logo = screen.getByRole("img", { name: "VoteNow" });
    expect(logo).toHaveAttribute("width", "64");
    expect(container).toHaveTextContent("VoteNow");
    expect(screen.getByText("Now").parentElement).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
