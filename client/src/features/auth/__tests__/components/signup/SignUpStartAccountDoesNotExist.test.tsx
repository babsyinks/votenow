import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SignUpStartAccountDoesNotExist from "features/auth/components/signup/SignUpStartAccountDoesNotExist";
import { vi } from "vitest";

import { mockErrorType } from "../types/authResults";

const mockTriggerRequest = vi.fn();
const mockClearError = vi.fn();
const mockNavigate = vi.fn();

let mockResponse: { success: boolean } | null = null;
let mockError: mockErrorType = null;

vi.mock("hooks/useAxios", () => ({
  useAxios: () => ({
    triggerRequest: mockTriggerRequest,
    response: mockResponse,
    error: mockError,
    clearError: mockClearError,
  }),
}));

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

beforeEach(() => {
  mockResponse = null;
  mockError = null;
  vi.clearAllMocks();
});

describe("SignUpStartAccountDoesNotExist", () => {
  it("renders the input and button", () => {
    render(<SignUpStartAccountDoesNotExist />);
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next/i })).toBeInTheDocument();
  });

  it("updates email input value", () => {
    render(<SignUpStartAccountDoesNotExist />);
    const input = screen.getByPlaceholderText(/email/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "test@example.com" } });
    expect(input.value).toBe("test@example.com");
  });

  it("calls triggerRequest with correct params when clicking Next", async () => {
    render(<SignUpStartAccountDoesNotExist />);
    const input = screen.getByPlaceholderText(/email/i);
    const button = screen.getByRole("button", { name: /next/i });

    fireEvent.change(input, { target: { value: "test@example.com" } });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockTriggerRequest).toHaveBeenCalledWith({
        params: {
          method: "POST",
          url: "/api/v1/auth/request-signup-code",
          data: { email: "test@example.com" },
        },
      });
    });
  });

  it("navigates to verify-code page on success", async () => {
    mockResponse = { success: true };

    render(<SignUpStartAccountDoesNotExist />);
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/verify-code?email=");
    });
  });

  it("marks the email and says what is wrong with it until it is changed", () => {
    mockError = { message: "This User Exists Already!" };

    render(<SignUpStartAccountDoesNotExist />);
    const input = screen.getByPlaceholderText(/email/i);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This User Exists Already!",
    );
    expect(input).toBeInvalid();

    expect(mockClearError).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "new@example.com" } });
    expect(mockClearError).toHaveBeenCalled();
  });
});
