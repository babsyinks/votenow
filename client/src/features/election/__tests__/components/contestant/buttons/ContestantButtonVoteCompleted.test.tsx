import { render, screen } from "@testing-library/react";
import { ButtonProps } from "components/ui/Button";
import { IProps } from "components/ui/I";
import ContestantButtonVoteCompleted from "features/election/components/contestant/buttons/ContestantButtonVoteCompleted";
import { vi } from "vitest";

vi.mock("components/ui/Button", () => ({
  default: ({ children, ...props }: ButtonProps) => (
    <button {...props}>{children}</button>
  ),
}));
vi.mock("components/ui/I", () => ({
  default: (props: IProps) => <i data-testid="vote-icon" {...props} />,
}));

describe("ContestantButtonVoteCompleted", () => {
  it("renders a green check icon when votedFor is true", () => {
    render(<ContestantButtonVoteCompleted votedFor={true} />);
    const button = screen.getByRole("button");
    const icon = screen.getByTestId("vote-icon");

    expect(button).toHaveClass("text-lime");
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveClass("fa-check-circle");
  });

  it("renders a red times icon when votedFor is false", () => {
    render(<ContestantButtonVoteCompleted votedFor={false} />);
    const button = screen.getByRole("button");
    const icon = screen.getByTestId("vote-icon");

    expect(button).toHaveClass("text-red");
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveClass("fa-times-circle");
  });

  it("always has base button and icon classes", () => {
    render(<ContestantButtonVoteCompleted votedFor={false} />);
    const button = screen.getByRole("button");
    const icon = screen.getByTestId("vote-icon");

    expect(button).toHaveClass("contestant-btn");
    expect(button).toHaveClass("bg-black");
    expect(button).toHaveClass("cs-not-allowed");

    expect(icon).toHaveClass("far");
    expect(icon).toHaveClass("fa-lg");
    expect(icon).toHaveClass("cs-not-allowed");
  });

  it("only says that a vote was cast when the choice is not shown", () => {
    render(<ContestantButtonVoteCompleted />);
    expect(screen.getByRole("button")).toHaveTextContent("You have voted");
    expect(screen.queryByTestId("vote-icon")).not.toBeInTheDocument();
  });
});
