import { render, screen, fireEvent } from "@testing-library/react";
import { BlockProps } from "components/ui/Block";
import { ElectionDetailsHeaderButtonProps } from "features/election/components/ElectionDetailsHeaderButton";
import ElectionDetailsHeaderButtons from "features/election/components/ElectionDetailsHeaderButtons";
import useOrientation from "hooks/useOrientation";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { vi, type Mock } from "vitest";

vi.mock("react-router-dom", () => ({
  useNavigate: vi.fn(),
}));

vi.mock("react-redux", () => ({ useSelector: vi.fn() }));

vi.mock("features/election/components/voterKey/FinishVotingButton", () => ({
  default: () => <button>Finish</button>,
}));

vi.mock("hooks/useOrientation", () => ({ default: vi.fn() }));

vi.mock("features/auth/components/SignOutButton", () => ({
  default: () => <button data-testid="btn-Sign Out">Sign Out</button>,
}));

vi.mock("components/ui/Block", () => ({
  default: ({ children, type }: BlockProps) => (
    <div data-testid={`block-${type}`}>{children}</div>
  ),
}));

vi.mock("features/election/components/ElectionDetailsHeaderButton", () => ({
  default: ({
    onClick,
    btnLabel,
    className,
  }: ElectionDetailsHeaderButtonProps) => (
    <button
      onClick={onClick}
      className={className}
      data-testid={`btn-${btnLabel}`}
    >
      {btnLabel}
    </button>
  ),
}));

const mockNavigate = vi.fn();

describe("ElectionDetailsHeaderButtons", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (useNavigate as Mock).mockReturnValue(mockNavigate);
    (useOrientation as Mock).mockReturnValue(true); // portrait
    vi.mocked(useSelector).mockReturnValue(false);
  });

  it("lets voters without an account finish instead of signing out", () => {
    vi.mocked(useSelector).mockReturnValue(true);
    render(<ElectionDetailsHeaderButtons role="user" />);

    expect(screen.getByText("Finish")).toBeInTheDocument();
    expect(screen.queryByText("Sign Out")).not.toBeInTheDocument();
  });

  it("renders the admin button for admin role", () => {
    render(<ElectionDetailsHeaderButtons role="admin" />);

    expect(screen.getByTestId("btn-Admin In")).toBeInTheDocument();
    expect(screen.getByTestId("btn-Sign Out")).toBeInTheDocument();
  });

  it("does not render the admin button for non-admin role", () => {
    render(<ElectionDetailsHeaderButtons role="user" />);

    expect(screen.queryByTestId("btn-Admin In")).not.toBeInTheDocument();
    expect(screen.getByTestId("btn-Sign Out")).toBeInTheDocument();
  });

  it("sets the right block type and class for portrait orientation", () => {
    render(<ElectionDetailsHeaderButtons role="admin" />);

    expect(screen.getByTestId("block-flex-vert-sb")).toBeInTheDocument();
    expect(screen.getByTestId("btn-Admin In")).toHaveClass("mb-5p");
  });

  it("sets the right block type and class for landscape orientation", () => {
    (useOrientation as Mock).mockReturnValue(false);
    render(<ElectionDetailsHeaderButtons role="admin" />);

    expect(screen.getByTestId("block-flex-horz-sb")).toBeInTheDocument();
    expect(screen.getByTestId("btn-Admin In")).toHaveClass("mr-5p");
  });

  it("navigates to /admin when admin clicks Admin In", () => {
    render(<ElectionDetailsHeaderButtons role="admin" />);

    fireEvent.click(screen.getByTestId("btn-Admin In"));

    expect(mockNavigate).toHaveBeenCalledWith("/admin");
  });

  it("Does not navigate to /admin if user is not admin", () => {
    render(<ElectionDetailsHeaderButtons role="user" />);

    expect(screen.queryByTestId("btn-Admin In")).not.toBeInTheDocument();

    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
