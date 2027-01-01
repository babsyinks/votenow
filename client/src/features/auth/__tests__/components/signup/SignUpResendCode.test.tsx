import { act, fireEvent, render, screen } from "@testing-library/react";
import SignUpResendCode from "features/auth/components/signup/SignUpResendCode";
import { vi } from "vitest";

import { mockErrorType } from "../types/authResults";

const mockTriggerRequest = vi.fn();
const mockClearError = vi.fn();
const mockOnResent = vi.fn();

let mockError: mockErrorType = null;

vi.mock("hooks/useAxios", () => ({
  useAxios: () => ({
    triggerRequest: mockTriggerRequest,
    response: null,
    error: mockError,
    clearError: mockClearError,
  }),
}));

const renderResendCode = () =>
  render(<SignUpResendCode email="test@example.com" onResent={mockOnResent} />);

const passSeconds = (seconds: number) =>
  act(() => {
    vi.advanceTimersByTime(seconds * 1000);
  });

const queryResendButton = () =>
  screen.queryByRole("button", { name: "Resend code" });

const clickResend = () =>
  act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Resend code" }));
  });

beforeEach(() => {
  mockError = null;
  vi.clearAllMocks();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("SignUpResendCode", () => {
  it("counts down from 60 seconds without a way to resend the code", () => {
    renderResendCode();
    expect(screen.getByText(/Didn't get the code\?/)).toHaveTextContent(
      "Resend code in 60s",
    );
    expect(queryResendButton()).not.toBeInTheDocument();

    passSeconds(59);
    expect(screen.getByText(/Resend code in 1s/)).toBeInTheDocument();
    expect(queryResendButton()).not.toBeInTheDocument();
  });

  it("shows the resend button instead of the countdown once it is over", () => {
    renderResendCode();
    passSeconds(60);
    expect(queryResendButton()).toBeEnabled();
    expect(screen.queryByText(/Resend code in/)).not.toBeInTheDocument();
  });

  it("sends another code, says so and starts the countdown again", async () => {
    mockTriggerRequest.mockResolvedValue({ success: true });
    renderResendCode();
    passSeconds(60);
    await clickResend();

    expect(mockTriggerRequest).toHaveBeenCalledTimes(1);
    expect(mockTriggerRequest).toHaveBeenCalledWith({
      params: {
        method: "POST",
        url: "/api/v1/auth/request-signup-code",
        data: { email: "test@example.com" },
      },
    });
    expect(mockOnResent).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent(
      "A new code has been sent to test@example.com",
    );
    expect(screen.getByText(/Resend code in 60s/)).toBeInTheDocument();
    expect(queryResendButton()).not.toBeInTheDocument();
  });

  it("can't be clicked again while a code is being sent", async () => {
    mockTriggerRequest.mockReturnValue(new Promise(() => {}));
    renderResendCode();
    passSeconds(60);
    await clickResend();
    expect(queryResendButton()).toBeDisabled();
  });

  it("lets the user try again when the code could not be sent", async () => {
    mockTriggerRequest.mockResolvedValue(null);
    renderResendCode();
    passSeconds(60);
    await clickResend();
    expect(mockOnResent).not.toHaveBeenCalled();
    expect(queryResendButton()).toBeEnabled();
  });

  it("says why the code could not be sent", () => {
    mockError = { message: "This User Exists Already!" };
    renderResendCode();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This User Exists Already!",
    );
  });
});
