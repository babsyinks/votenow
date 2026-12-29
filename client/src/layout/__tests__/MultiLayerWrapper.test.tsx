import { render, screen } from "@testing-library/react";
import MultiLayerWrapper from "layout/MultiLayerWrapper";

describe("MultiLayerWrapper", () => {
  const TestContent = () => <div>Wrapped content</div>;

  it("renders children inside the inner Block", () => {
    render(
      <MultiLayerWrapper>
        <TestContent />
      </MultiLayerWrapper>,
    );

    expect(screen.getByText("Wrapped content")).toBeInTheDocument();
  });

  it("applies correct class names to both Block layers", () => {
    render(
      <MultiLayerWrapper>
        <TestContent />
      </MultiLayerWrapper>,
    );

    const outerBlock = screen.getByTestId("outer-block");
    const innerBlock = screen.getByTestId("inner-block");

    expect(outerBlock).toHaveClass("mnh-100vh");
    expect(innerBlock).toHaveClass("bg-white-transparent");
    expect(innerBlock).toHaveClass("border-rounded-16");
    expect(innerBlock).toHaveClass("p-2r");
    expect(innerBlock).toHaveClass("mxw-600");
    expect(innerBlock).toHaveClass("ta-center");
    expect(innerBlock).toHaveClass("fadeIn");
  });
});
