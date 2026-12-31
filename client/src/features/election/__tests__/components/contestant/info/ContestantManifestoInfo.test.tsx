import { render, screen } from "@testing-library/react";
import ContestantManifestoInfo from "features/election/components/contestant/info/ContestantManifestoInfo";

describe("ContestantManifestoInfo", () => {
  it("renders the manifesto text", () => {
    const manifesto =
      "I promise to improve student welfare and provide free lunch.";
    render(<ContestantManifestoInfo manifesto={manifesto} />);
    expect(screen.getByText(manifesto)).toBeInTheDocument();
  });

  it("shows how the manifesto was formatted", () => {
    render(
      <ContestantManifestoInfo manifesto="<h3>Welfare</h3><p><strong>Free</strong> lunch</p>" />,
    );
    expect(
      screen.getByRole("heading", { name: "Welfare" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Free").tagName).toBe("STRONG");
  });
});
