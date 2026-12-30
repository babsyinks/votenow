import { render, screen } from "@testing-library/react";
import SignUpStart from "pages/SignUpStart";
import { vi } from "vitest";

vi.mock("features/auth/components/AuthHeading", () => ({
  default: () => <h1>Create your account</h1>,
}));

vi.mock(
  "features/auth/components/signup/SignUpStartAccountDoesNotExist",
  () => ({
    default: () => (
      <div data-testid="account-does-not-exist">
        Account Does Not Exist Component
      </div>
    ),
  }),
);

vi.mock("features/auth/components/signup/SignUpStartAccountExists", () => ({
  default: () => (
    <div data-testid="account-exists">Account Exists Component</div>
  ),
}));

vi.mock("features/auth/components/signup/SignUpStartSocialNote", () => ({
  default: () => <div data-testid="social-note">Social Note Component</div>,
}));

describe("SignUpStart", () => {
  it("renders without crashing", () => {
    render(<SignUpStart />);
    expect(screen.getByText("Create your account")).toBeInTheDocument();
  });

  it("renders SignUpStartSocialNote", () => {
    render(<SignUpStart />);
    expect(screen.getByTestId("social-note")).toBeInTheDocument();
  });

  it("renders SignUpStartAccountDoesNotExist", () => {
    render(<SignUpStart />);
    expect(screen.getByTestId("account-does-not-exist")).toBeInTheDocument();
  });

  it("renders SignUpStartAccountExists", () => {
    render(<SignUpStart />);
    expect(screen.getByTestId("account-exists")).toBeInTheDocument();
  });
});
