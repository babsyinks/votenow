import { render, screen } from "@testing-library/react";
import type { HrProps } from "components/ui/Hr";
import type { AuthFrameProps } from "features/auth/components/AuthFrame";
import type { AuthHeadingProps } from "features/auth/components/AuthHeading";
import { userNotAuthenticated } from "features/auth/userAuthSlice";
import useWindowSize from "hooks/useWindowSize";
import SignIn from "pages/SignIn";
import { useDispatch } from "react-redux";
import { vi } from "vitest";

vi.mock("react-redux", () => ({
  useDispatch: vi.fn(),
}));
vi.mock("hooks/useWindowSize");

vi.mock("components/ui/Hr", () => ({
  default: (props: HrProps) => (
    <div data-testid="hr" {...props}>
      Mock Hr
    </div>
  ),
}));
vi.mock("features/auth/components/AuthFrame", () => ({
  default: ({ children, className }: AuthFrameProps) => (
    <div data-testid="auth-frame" className={className}>
      {children}
    </div>
  ),
}));
vi.mock("features/auth/components/AuthHeading", () => ({
  default: ({ children }: AuthHeadingProps) => (
    <div data-testid="auth-heading">{children}</div>
  ),
}));
vi.mock("features/auth/components/signIn/SignInForm", () => ({
  default: () => <div data-testid="sign-in-form">SignInForm</div>,
}));
vi.mock("features/auth/components/socials/SocialButtons", () => ({
  default: () => <div data-testid="social-buttons">SocialButtons</div>,
}));
vi.mock("features/auth/components/signIn/SignInAccountDoesNotExist", () => ({
  default: () => <div data-testid="account-does-not-exist">No Account</div>,
}));

describe("SignIn component", () => {
  const mockDispatch = vi.fn();
  const mockUseDispatch = vi.mocked(useDispatch);
  const mockUseWindowSize = vi.mocked(useWindowSize);

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseDispatch.mockReturnValue(mockDispatch);
    mockUseWindowSize.mockReturnValue({ height: 700, width: 1024 });

    window.history.pushState({}, "", "/");
  });

  it("renders all expected children", () => {
    render(<SignIn />);
    expect(screen.getByTestId("auth-frame")).toBeInTheDocument();
    expect(screen.getByTestId("auth-heading")).toHaveTextContent("Sign in");
    expect(screen.getByTestId("sign-in-form")).toBeInTheDocument();
    expect(screen.getByTestId("social-buttons")).toBeInTheDocument();
    expect(screen.getByTestId("account-does-not-exist")).toBeInTheDocument();
    expect(screen.getByTestId("hr")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("dispatches userNotAuthenticated and says why signing in with an account elsewhere failed", () => {
    window.history.pushState({}, "", "/?error=Session+expired");

    render(<SignIn />);

    expect(mockDispatch).toHaveBeenCalledWith(userNotAuthenticated());
    expect(screen.getByRole("alert")).toHaveTextContent("Session expired");
  });

  it("adds mb-1p5r class if window height is less than 650", () => {
    mockUseWindowSize.mockReturnValueOnce({ height: 600, width: 1024 });
    render(<SignIn />);
    expect(screen.getByTestId("auth-frame")).toHaveClass("mb-1p5r");
  });
});
