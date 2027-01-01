import { render, screen, fireEvent } from "@testing-library/react";
import { ButtonProps } from "components/ui/Button";
import ElectionDetailsHeaderButton from "features/election/components/ElectionDetailsHeaderButton";
import { ShieldCheck } from "lucide-react";
import { vi } from "vitest";

vi.mock("components/ui/Button", () => ({
  default: ({ onClick, className, children }: ButtonProps) => (
    <button onClick={onClick} className={className} data-testid="custom-button">
      {children}
    </button>
  ),
}));

describe("ElectionDetailsHeaderButton", () => {
  it("renders the button with the correct label and icon", () => {
    render(
      <ElectionDetailsHeaderButton
        onClick={() => {}}
        btnLabel="Click Me"
        icon={ShieldCheck}
      />,
    );
    const button = screen.getByTestId("custom-button");
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent("Click Me");
    expect(button.querySelector("svg")).toBeInTheDocument();
  });

  it("applies the default and custom class names", () => {
    render(
      <ElectionDetailsHeaderButton
        onClick={() => {}}
        btnLabel="Test"
        icon={ShieldCheck}
        className="custom-class"
      />,
    );
    const button = screen.getByTestId("custom-button");
    expect(button).toHaveClass("bg-slateblue", "text-white", "custom-class");
  });

  it("calls onClick when clicked", () => {
    const mockClick = vi.fn();
    render(
      <ElectionDetailsHeaderButton
        onClick={mockClick}
        btnLabel="Vote"
        icon={ShieldCheck}
      />,
    );
    const button = screen.getByTestId("custom-button");
    fireEvent.click(button);
    expect(mockClick).toHaveBeenCalledTimes(1);
  });
});
