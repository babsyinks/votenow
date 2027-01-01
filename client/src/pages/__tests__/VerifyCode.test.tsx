import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { setUserJustVerified } from "features/auth/verificationSlice";
import { useAxios } from "hooks/useAxios";
import VerifyCode from "pages/VerifyCode";
import { useDispatch } from "react-redux";
import { useSearchParams, useNavigate } from "react-router-dom";
import { vi } from "vitest";

vi.mock("react-router-dom", async () => ({
  ...(await vi.importActual("react-router-dom")),
  useSearchParams: vi.fn(),
  useNavigate: vi.fn(),
}));

vi.mock("react-redux", () => ({
  useDispatch: vi.fn(),
}));

vi.mock("hooks/useAxios", () => ({
  useAxios: vi.fn(),
}));

describe("VerifyCode component", () => {
  const mockNavigate = vi.fn();
  const mockDispatch = vi.fn();
  const mockTriggerRequest = vi.fn();
  const mockClearError = vi.fn();
  const mockedUseNavigate = vi.mocked(useNavigate);
  const mockUseSearchParams = vi.mocked(useSearchParams);
  const mockUseDispatch = vi.mocked(useDispatch);
  const mockUseAxios = vi.mocked(useAxios);

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSearchParams.mockReturnValue([
      new URLSearchParams({ email: "test@example.com" }),
      vi.fn(),
    ]);
    mockedUseNavigate.mockReturnValue(mockNavigate);
    mockUseDispatch.mockReturnValue(mockDispatch);
    mockUseAxios.mockReturnValue({
      response: null,
      error: null,
      triggerRequest: mockTriggerRequest,
      clearError: vi.fn(),
    });
  });

  it("renders email and heading", () => {
    render(<VerifyCode />);
    expect(
      screen.getByText(/Enter the 6-digit code sent to/i),
    ).toBeInTheDocument();
    expect(screen.getByText("test@example.com")).toBeInTheDocument();
  });

  it("disables verify button when code is not 6 digits", () => {
    render(<VerifyCode />);
    const button = screen.getByRole("button", { name: /verify/i });
    expect(button).toBeDisabled();
  });

  it("enables verify button when code is 6 digits", () => {
    render(<VerifyCode />);
    const input = screen.getByPlaceholderText("Code");
    fireEvent.change(input, { target: { value: "123456" } });
    const button = screen.getByRole("button", { name: /verify/i });
    expect(button).toBeEnabled();
  });

  it("calls triggerRequest with correct data when Verify button is clicked", async () => {
    render(<VerifyCode />);
    const input = screen.getByPlaceholderText("Code");
    fireEvent.change(input, { target: { value: "654321" } });
    fireEvent.click(screen.getByRole("button", { name: /verify/i }));

    await waitFor(() => {
      expect(mockTriggerRequest).toHaveBeenCalledWith({
        params: {
          method: "POST",
          url: "/api/v1/auth/verify-signup-code",
          data: {
            email: "test@example.com",
            code: "654321",
          },
        },
      });
    });
  });

  it("shows that the Verify button is busy until the code was checked", async () => {
    let finish!: (response: { success: boolean } | null) => void;
    mockTriggerRequest.mockReturnValueOnce(
      new Promise((resolve) => (finish = resolve)),
    );
    render(<VerifyCode />);
    fireEvent.change(screen.getByPlaceholderText("Code"), {
      target: { value: "654321" },
    });
    const button = screen.getByRole("button", { name: /verify/i });
    expect(button).toHaveAttribute("aria-busy", "false");

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toBeDisabled();

    await act(async () => finish(null));
    expect(button).toHaveAttribute("aria-busy", "false");
    expect(button).toBeEnabled();
  });

  it("redirects to /signup-start if email is missing", () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams(), vi.fn()]);
    render(<VerifyCode />);
    expect(mockNavigate).toHaveBeenCalledWith("/signup-start");
  });

  it("marks a refused code and says that it is invalid until it is changed", () => {
    mockUseAxios.mockReturnValue({
      response: null,
      error: { message: "Invalid or expired code" },
      triggerRequest: mockTriggerRequest,
      clearError: mockClearError,
    });

    render(<VerifyCode />);
    const input = screen.getByPlaceholderText("Code");
    expect(screen.getByText("Invalid sign up code!")).toBeInTheDocument();
    expect(input).toBeInvalid();

    expect(mockClearError).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "1" } });
    expect(mockClearError).toHaveBeenCalled();
  });

  it("empties the code field when another code is sent", async () => {
    vi.useFakeTimers();
    mockTriggerRequest.mockResolvedValueOnce({ success: true });

    render(<VerifyCode />);
    const input = screen.getByPlaceholderText("Code");
    fireEvent.change(input, { target: { value: "123456" } });

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Resend code" }));
    });
    vi.useRealTimers();

    expect(input).toHaveValue(null);
    expect(screen.getByRole("button", { name: /verify/i })).toBeDisabled();
  });

  it("dispatches setUserJustVerified and navigates to /register on success", () => {
    mockUseAxios.mockReturnValue({
      response: { success: true },
      error: null,
      triggerRequest: mockTriggerRequest,
      clearError: vi.fn(),
    });

    render(<VerifyCode />);
    expect(mockDispatch).toHaveBeenCalledWith(setUserJustVerified(true));
    // The next page may still have to load
    expect(screen.getByRole("button", { name: /verify/i })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(mockNavigate).toHaveBeenCalledWith(
      "/register?email=test%40example.com",
      {
        replace: true,
      },
    );
  });
});
