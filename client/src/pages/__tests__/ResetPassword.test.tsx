import { render, screen } from "@testing-library/react";
import type { AuthFrameProps } from "features/auth/components/AuthFrame";
import type { AuthHeadingProps } from "features/auth/components/AuthHeading";
import type { ForgotPasswordResetPasswordProps } from "features/auth/components/forgotPassword/ForgotPasswordResetPassword";
import ResetPassword from "pages/ResetPassword";
import { useEffect } from "react";
import { vi } from "vitest";

vi.mock("features/auth/components/AuthFrame", () => ({
  default: ({ children, className }: AuthFrameProps) => (
    <div data-testid="auth-frame" className={className}>
      {children}
    </div>
  ),
}));

vi.mock("features/auth/components/AuthHeading", () => ({
  default: ({ children }: AuthHeadingProps) => (
    <h1 data-testid="auth-heading">{children}</h1>
  ),
}));

vi.mock(
  "features/auth/components/forgotPassword/ForgotPasswordResetPassword",
  () => ({
    default: function MockForgotPasswordResetPassword({
      setBottomSpacingClass,
    }: ForgotPasswordResetPasswordProps) {
      useEffect(() => {
        setBottomSpacingClass("mb-1p5r");
      }, [setBottomSpacingClass]);

      return <div data-testid="reset-password-form">ResetForm</div>;
    },
  }),
);

describe("ForgotPassword", () => {
  it("renders AuthHeading and ForgotPasswordResetPassword inside AuthFrame", () => {
    render(<ResetPassword />);

    expect(screen.getByTestId("auth-heading")).toHaveTextContent(
      "Reset Password",
    );

    expect(screen.getByTestId("reset-password-form")).toBeInTheDocument();

    const frame = screen.getByTestId("auth-frame");
    expect(frame).toBeInTheDocument();
    expect(frame).toHaveClass("mb-1p5r"); // updated by child
  });
});
